import prisma from "../lib/prisma.js";

/**
 * Create a new path for a user
 * POST /api/paths
 */
export const createPath = async (req, res) => {
  try {
    const {
      userId,
      templateId,
      startDate,
      dailyHours,
      totalDays,
      pathLevel,
      ghostRunnerName,
    } = req.body;

    // Validation
    if (!userId || !templateId || !startDate) {
      return res.status(400).json({
        error: "Missing required fields: userId, templateId, startDate",
      });
    }

    // Verify template exists
    const template = await prisma.pathTemplate.findUnique({
      where: { id: templateId },
    });

    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }

    // Verify user exists, or create one for MVP (no auth flow yet)
    let user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      // Auto-create user for MVP testing (when auth flow is not implemented)
      // Generate a temporary email based on userId
      const tempEmail = `${userId.replace(/[^a-zA-Z0-9]/g, "_")}@temp.idealself.local`;

      try {
        user = await prisma.user.create({
          data: {
            id: userId,
            email: tempEmail,
            passwordHash: "temp_no_auth_yet", // Will be replaced when auth is implemented
            role: "USER",
            isPremium: false,
            preferredMode: "positive",
            ghostRunnerName: ghostRunnerName || "Ghost Runner",
          },
        });
        console.log(`[MVP] Auto-created user: ${userId}`);
      } catch (error) {
        // If user creation fails (e.g., email conflict), try to find by email or ID
        if (error.code === "P2002") {
          // Try to find by email first
          user = await prisma.user.findUnique({
            where: { email: tempEmail },
          });
          // If still not found, try by ID (in case ID was the conflict)
          if (!user) {
            user = await prisma.user.findUnique({
              where: { id: userId },
            });
          }
        }
        if (!user) {
          console.error("Error creating user:", error);
          return res
            .status(500)
            .json({ error: "Failed to create user account" });
        }
      }
    } else if (user && ghostRunnerName) {
      // Update existing user with chosen ghost runner name if provided
      await prisma.user.update({
        where: { id: userId },
        data: { ghostRunnerName },
      });
    }

    // Check if user already has an active path
    const activePath = await prisma.path.findFirst({
      where: {
        userId,
        status: "active",
      },
    });

    if (activePath) {
      return res.status(409).json({
        error:
          "User already has an active path. Please complete or pause the current path first.",
        activePathId: activePath.id,
      });
    }

    // Create new path
    const path = await prisma.path.create({
      data: {
        userId,
        templateId,
        dailyHours: dailyHours || template.dailyHours || 4,
        totalDays: totalDays || template.totalDays || 14,
        startDate: new Date(startDate),
        pathType:
          pathLevel === "basic"
            ? "LEARNER"
            : pathLevel === "intermediate"
              ? "PROFESSIONAL"
              : "CUSTOM",
        status: "active",
        currentDay: 0,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            ghostRunnerName: true,
          },
        },
      },
    });

    res.status(201).json(path);
  } catch (error) {
    console.error("Create path error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get user's active path
 * GET /api/paths/active/:userId
 */
export const getActivePath = async (req, res) => {
  try {
    const { userId } = req.params;

    const path = await prisma.path.findFirst({
      where: {
        userId,
        status: "active",
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            ghostRunnerName: true,
          },
        },
        checkins: {
          orderBy: {
            completedAt: "asc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!path) {
      return res.status(404).json({ error: "No active path found" });
    }

    res.json(path);
  } catch (error) {
    console.error("Get active path error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get all paths for a user
 * GET /api/paths/user/:userId
 */
export const getUserPaths = async (req, res) => {
  try {
    const { userId } = req.params;

    const paths = await prisma.path.findMany({
      where: { userId },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        stats: true,
      },
    });

    res.json(paths);
  } catch (error) {
    console.error("Get user paths error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Check in a task (mark as completed)
 * POST /api/paths/:pathId/checkin
 */
export const checkInTask = async (req, res) => {
  try {
    const { pathId } = req.params;
    const { taskId, dayNumber } = req.body;

    if (!taskId || dayNumber === undefined) {
      return res.status(400).json({
        error: "Missing required fields: taskId, dayNumber",
      });
    }

    // Get path
    const path = await prisma.path.findUnique({
      where: { id: pathId },
      include: { stats: true },
    });

    if (!path) {
      return res.status(404).json({ error: "Path not found" });
    }

    // Check if checkin already exists
    const existingCheckin = await prisma.checkin.findFirst({
      where: {
        pathId,
        problemId: taskId,
        dayNumber,
      },
    });

    if (existingCheckin) {
      // Update existing checkin
      await prisma.checkin.update({
        where: { id: existingCheckin.id },
        data: { completedAt: new Date() },
      });
    } else {
      // Create new checkin
      await prisma.checkin.create({
        data: {
          pathId,
          problemId: taskId,
          dayNumber,
          completedAt: new Date(),
        },
      });
    }

    // Update path's currentDay if this is a new day
    if (dayNumber > path.currentDay) {
      await prisma.path.update({
        where: { id: pathId },
        data: { currentDay: dayNumber },
      });
    }

    // Recalculate stats
    const shadowDay =
      Math.floor(
        (new Date() - new Date(path.startDate)) / (1000 * 60 * 60 * 24),
      ) + 1;
    const newCurrentDay = Math.max(path.currentDay, dayNumber);
    const gap = shadowDay - newCurrentDay;

    // Update or create stats
    if (path.stats) {
      await prisma.pathStats.update({
        where: { pathId },
        data: {
          largestGap: Math.max(path.stats.largestGap || 0, gap),
          updatedAt: new Date(),
        },
      });
    } else {
      await prisma.pathStats.create({
        data: {
          pathId,
          largestGap: Math.max(0, gap),
        },
      });
    }

    // Return updated path
    const updatedPath = await prisma.path.findUnique({
      where: { id: pathId },
      include: {
        stats: true,
        checkins: {
          where: { dayNumber },
          orderBy: { completedAt: "desc" },
        },
      },
    });

    res.json(updatedPath);
  } catch (error) {
    console.error("Check-in error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
