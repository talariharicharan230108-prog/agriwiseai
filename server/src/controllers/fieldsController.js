import { supabase } from '../config/supabase.js';
import { CreateFieldSchema } from '../../../shared/validators.js';

/**
 * Fetch all fields owned by the authenticated user
 */
export const getFields = async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('fields')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

/**
 * Register a new agricultural field plot
 */
export const createField = async (req, res, next) => {
  try {
    const validation = CreateFieldSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: validation.error.flatten().fieldErrors
      });
    }

    const { data, error } = await supabase
      .from('fields')
      .insert({
        ...validation.data,
        user_id: req.user.id
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};
