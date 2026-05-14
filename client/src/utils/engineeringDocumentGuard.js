import { ENGINEERING_KEYWORDS } from '../config/constants.js';

/**
 * Heuristic: filename and/or a short text sample look like engineering / bid-technical material.
 */
export function validateEngineeringDocument(fileName, content = '') {
  const lowerFileName = fileName.toLowerCase();
  const lowerContent = content.toLowerCase();
  const combined = `${lowerFileName} ${lowerContent.substring(0, 5000)}`;

  const hasEngineeringKeyword = ENGINEERING_KEYWORDS.some((keyword) =>
    combined.includes(keyword.toLowerCase()),
  );

  if (content.length < 100) {
    return ENGINEERING_KEYWORDS.some((keyword) => lowerFileName.includes(keyword.toLowerCase()));
  }

  return hasEngineeringKeyword;
}
