'use server';
/**
 * @fileOverview A medical assistant AI agent that suggests follow-up questions and potential conditions based on a patient's medical history.
 *
 * - medicalHistoryAssistant - A function that handles the medical history analysis process.
 * - MedicalHistoryAssistantInput - The input type for the medicalHistoryAssistant function.
 * - MedicalHistoryAssistantOutput - The return type for the medicalHistoryAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MedicalHistoryAssistantInputSchema = z.object({
  medicalHistory: z
    .string()
    .describe("The patient's initial medical history input."),
});
export type MedicalHistoryAssistantInput = z.infer<
  typeof MedicalHistoryAssistantInputSchema
>;

const MedicalHistoryAssistantOutputSchema = z.object({
  suggestedQuestions: z
    .array(z.string())
    .describe(
      'A list of relevant follow-up questions for the clinic staff to ask the patient.'
    ),
  potentialConditions: z
    .array(z.string())
    .describe(
      'A list of potential medical conditions that might be related to the provided history.'
    ),
});
export type MedicalHistoryAssistantOutput = z.infer<
  typeof MedicalHistoryAssistantOutputSchema
>;

export async function medicalHistoryAssistant(
  input: MedicalHistoryAssistantInput
): Promise<MedicalHistoryAssistantOutput> {
  return medicalHistoryAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'medicalHistoryAssistantPrompt',
  input: {schema: MedicalHistoryAssistantInputSchema},
  output: {schema: MedicalHistoryAssistantOutputSchema},
  prompt: `You are a helpful medical assistant. Based on the provided patient medical history, suggest relevant follow-up questions to ensure a thorough understanding, and list any potential medical conditions that might be related.

Medical History: {{{medicalHistory}}}`,
});

const medicalHistoryAssistantFlow = ai.defineFlow(
  {
    name: 'medicalHistoryAssistantFlow',
    inputSchema: MedicalHistoryAssistantInputSchema,
    outputSchema: MedicalHistoryAssistantOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
