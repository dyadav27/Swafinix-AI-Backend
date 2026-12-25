const { gemini } = require("../config");
const logger = require("../utils/logger");

const geminiService = {
  async generateResponse(message) {
    try {
      if (!gemini?.model?.generateContent) {
        throw new Error(
          "Gemini model is not initialized. Check gemini.js config."
        );
      }


      const result = await gemini.model.generateContent({
        contents: [
          {
            role: "user",
            parts: [{ text: message }],
          },
        ],
      });


      // Extract text from Gemini's response
      let responseText = "";
      if (result?.response?.text) {
        responseText = result.response.text();
      } else if (result?.candidates?.[0]?.content?.parts?.[0]?.text) {
        responseText = result.candidates[0].content.parts[0].text;
      } else if (
        Array.isArray(result) &&
        result[0]?.candidates?.[0]?.content?.parts?.[0]?.text
      ) {
        // Handle alternative SDK return formats
        responseText = result[0].candidates[0].content.parts[0].text;
      } else {
        logger.warn(
          "Unexpected Gemini response format. Returning default message."
        );
        responseText = "I'm sorry, I couldn't process that.";
      }

      return responseText;
    } catch (error) {
      logger.error("Gemini AI error:", error);
      throw new Error("Failed to generate response from Gemini AI");
    }
  },
};

module.exports = geminiService;
