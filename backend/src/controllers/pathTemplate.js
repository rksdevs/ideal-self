import prisma from '../lib/prisma.js';

/**
 * Get all templates - returns summary data (without full templateData)
 * Query params: ?pathLevel=basic&isCustom=false
 */
export const getTemplates = async (req, res) => {
  try {
    const { pathLevel, isCustom } = req.query;
    
    const where = {};
    if (pathLevel) where.pathLevel = pathLevel;
    if (isCustom !== undefined) where.isCustom = isCustom === 'true';

    const templates = await prisma.pathTemplate.findMany({
      where,
      select: {
        id: true,
        name: true,
        description: true,
        pathLevel: true,
        totalDays: true,
        dailyHours: true,
        isCustom: true,
        version: true,
        createdAt: true,
        updatedAt: true,
        // Exclude templateData for list view (too large)
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(templates);
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Get single template by ID - returns full templateData
 */
export const getTemplate = async (req, res) => {
  try {
    const { id } = req.params;

    const template = await prisma.pathTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    res.json(template);
  } catch (error) {
    console.error('Get template error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Create new template - accepts templateData JSONB
 * Validates structure and sets pathLevel/isCustom based on input
 */
export const createTemplate = async (req, res) => {
  try {
    const { id, name, description, templateData, pathLevel, totalDays, dailyHours } = req.body;

    // Basic validation
    if (!id || !name || !templateData) {
      return res.status(400).json({ 
        error: 'Missing required fields: id, name, templateData' 
      });
    }

    // Validate templateData structure
    if (!templateData.type) {
      return res.status(400).json({ 
        error: 'templateData must have a type field' 
      });
    }

    // Determine isCustom based on type
    const isCustom = templateData.type === 'custom';
    
    // Use provided pathLevel or derive from templateData
    const finalPathLevel = pathLevel || templateData.pathLevel || 'custom';

    const template = await prisma.pathTemplate.create({
      data: {
        id,
        name,
        description,
        pathLevel: finalPathLevel,
        isCustom,
        totalDays,
        dailyHours,
        templateData,
        version: templateData.version || 1,
      },
    });

    res.status(201).json(template);
  } catch (error) {
    console.error('Create template error:', error);
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Template with this ID already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Update template - validates templateData if provided
 */
export const updateTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { templateData, pathLevel, ...otherData } = req.body;

    // Build update data
    const updateData = { ...otherData };

    // If templateData is provided, validate and update
    if (templateData) {
      if (!templateData.type) {
        return res.status(400).json({ 
          error: 'templateData must have a type field' 
        });
      }
      updateData.templateData = templateData;
      updateData.isCustom = templateData.type === 'custom';
      if (templateData.version) {
        updateData.version = templateData.version;
      }
    }

    // Update pathLevel if provided
    if (pathLevel) {
      updateData.pathLevel = pathLevel;
    }

    const template = await prisma.pathTemplate.update({
      where: { id },
      data: updateData,
    });

    res.json(template);
  } catch (error) {
    console.error('Update template error:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteTemplate = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.pathTemplate.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error) {
    console.error('Delete template error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
