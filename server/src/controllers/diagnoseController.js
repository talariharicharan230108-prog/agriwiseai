import { supabase } from '../config/supabase.js';
import * as geminiService from '../services/geminiService.js';
import * as supabaseService from '../services/supabaseService.js';

/**
 * Handle crop disease diagnosis from image uploads
 */
export const diagnoseImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Please upload an image file" });
    }

    const { field_id } = req.body;
    let verifiedFieldId = null;

    // Verify field exists and belongs to this user if field_id is provided
    if (field_id) {
      const { data: field, error: fieldError } = await supabase
        .from('fields')
        .select('id')
        .eq('id', field_id)
        .eq('user_id', req.user.id)
        .single();

      if (fieldError || !field) {
        return res.status(400).json({ error: "Invalid field ID or access denied" });
      }
      verifiedFieldId = field.id;
    }

    // 1. Upload file buffer to Supabase Storage
    const publicUrl = await supabaseService.uploadDiagnosticImage(
      req.user.id,
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype
    );

    // 2. Perform Gemini vision analysis on the image buffer
    const diagnosis = await geminiService.diagnoseDisease(
      req.file.buffer,
      req.file.mimetype
    );

    // 3. Persist diagnostic data
    const { data: record, error: insertError } = await supabase
      .from('disease_diagnostics')
      .insert({
        user_id: req.user.id,
        field_id: verifiedFieldId,
        image_url: publicUrl,
        detected_disease: diagnosis.diseaseName || "Unknown Pathology",
        confidence_score: diagnosis.confidenceScore || 0.0,
        pathogen_type: diagnosis.pathogenType || "Unknown",
        treatment_plan: diagnosis
      })
      .select()
      .single();

    if (insertError) {
      console.error("Database insert error for diagnostic:", insertError);
      return res.status(500).json({ error: "Diagnosis completed but saving record failed" });
    }

    return res.status(201).json(record);
  } catch (error) {
    next(error);
  }
};

/**
 * Fetch past diagnostics for the user
 */
export const getDiagnostics = async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('disease_diagnostics')
      .select('*, field:fields(name)')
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
