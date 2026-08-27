import { supabase } from '../config/supabase.js';
import * as geminiService from '../services/geminiService.js';
import { GenerateAdvisorySchema } from '../../../shared/validators.js';

/**
 * Generate a new AI advisory recommendation plan
 */
export const createAdvisory = async (req, res, next) => {
  try {
    const validation = GenerateAdvisorySchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: validation.error.flatten().fieldErrors
      });
    }

    const { field_id, crop_name, growth_stage, user_notes } = validation.data;

    // Verify field exists and belongs to this user
    const { data: field, error: fieldError } = await supabase
      .from('fields')
      .select('*')
      .eq('id', field_id)
      .eq('user_id', req.user.id)
      .single();

    if (fieldError || !field) {
      return res.status(404).json({ error: "Field not found or access denied" });
    }

    // Call Gemini API to generate structured crop advisory
    const rawAiResponse = await geminiService.generateAdvisory(
      field,
      crop_name,
      growth_stage,
      user_notes
    );

    const riskLevel = rawAiResponse.riskLevel || 'Low';

    // Persist advisory to database
    const { data: advisory, error: insertError } = await supabase
      .from('advisories')
      .insert({
        user_id: req.user.id,
        field_id: field.id,
        crop_name,
        growth_stage,
        user_notes: user_notes || null,
        raw_ai_response: rawAiResponse,
        risk_level: riskLevel
      })
      .select()
      .single();

    if (insertError) {
      console.error("Failed to save advisory:", insertError);
      return res.status(500).json({ error: "Advisory generated but saving to database failed" });
    }

    return res.status(201).json(advisory);
  } catch (error) {
    next(error);
  }
};

/**
 * Fetch list of advisories for the current user
 */
export const getAdvisories = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await supabase
      .from('advisories')
      .select('*, field:fields(name)', { count: 'exact' })
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({
      data,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: count
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get detailed view of a single advisory
 */
export const getAdvisoryById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('advisories')
      .select('*, field:fields(name, size_acres, soil_type, ph_level, irrigation_type)')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: "Advisory not found" });
    }

    return res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};
