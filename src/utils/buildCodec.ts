import type { AppState } from '../types'

// URL handling utilities with compact encoding

/**
 * Encodes the complete app state into a compact URL-friendly string
 * Then converts to base64 for even more compactness
 */
export const encodeStateToURL = (state: AppState): string => {
  // Check if there's any state to encode
  const hasLevels = Object.keys(state.selectedLevels).length > 0;
  const hasLuminaSelected = state.luminaSelectedPictos.length > 0;
  const hasPictoSelected = state.pictoSelectedPictos.length > 0;
  const hasComment = state.comment && state.comment.trim() !== '';
  const hasBuildTitle = state.buildTitle && state.buildTitle.trim() !== '';
  const hasCharacter = state.selectedCharacterId !== undefined;
  const hasSkills = state.selectedSkillIds && state.selectedSkillIds.length > 0;

  if (!hasLevels && !hasLuminaSelected && !hasPictoSelected && !hasComment && !hasBuildTitle && !hasCharacter && !hasSkills) {
    return '';
  }

  // Create a compact representation of the state
  const stateObj: Record<string, string | number | undefined> = {};

  // Add selected levels if any
  if (hasLevels) {
    stateObj.l = Object.entries(state.selectedLevels).map(([id, level]) => {
      // Extract the numeric part from the picto ID (e.g., "picto-42" -> "42")
      const idNumber = id.split('-')[1] || id;
      return `${idNumber}:${level}`;
    }).join(',');
  }

  // Add lumina selected pictos if any
  if (hasLuminaSelected) {
    stateObj.ls = state.luminaSelectedPictos.map(id => {
      // Extract the numeric part from the picto ID
      return id.split('-')[1] || id;
    }).join(',');
  }

  // Add picto selected pictos if any
  if (hasPictoSelected) {
    stateObj.ps = state.pictoSelectedPictos.map(id => {
      // Extract the numeric part from the picto ID
      return id.split('-')[1] || id;
    }).join(',');
  }

  // Add selected character ID if any
  if (hasCharacter) {
    stateObj.ch = state.selectedCharacterId;
  }

  // Add selected skill IDs if any
  if (hasSkills && state.selectedSkillIds) {
    stateObj.sk = state.selectedSkillIds.join(',');
  }

  // Add comment if any
  if (hasComment) {
    stateObj.c = state.comment;
  }

  // Add build title if any
  if (hasBuildTitle) {
    stateObj.t = state.buildTitle;
  }

  // Convert to JSON and then to base64
  // ASCII escapes preserve the original base64 format for non-Latin titles too.
  return btoa(JSON.stringify(stateObj).replace(/[^\x00-\xff]/g, char =>
    '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0')
  ));
};

/**
 * Decodes a compact URL-friendly string back into the complete app state
 */
export const decodeStateFromURL = (hash: string): AppState => {
  // Default empty state
  const emptyState: AppState = {
    selectedLevels: {},
    luminaSelectedPictos: [],
    pictoSelectedPictos: [],
    comment: '',
    buildTitle: '',
    selectedCharacterId: undefined,
    selectedSkillIds: []
  };


  if (!hash) return emptyState;

  try {
    // Decode from base64
    const jsonString = atob(hash);

    // Parse the JSON
    const stateObj = JSON.parse(jsonString);

    // Initialize result with empty state
    const result: AppState = { ...emptyState };

    // Parse selected levels if present
    if (stateObj.l) {
      const levelPairs = stateObj.l.split(',');
      levelPairs.forEach((pair: string) => {
        const [idNumber, level] = pair.split(':');
        if (idNumber && level) {
          // Reconstruct the full picto ID
          const pictoId = `picto-${idNumber}`;
          result.selectedLevels[pictoId] = level;
        }
      });
    }

    // Parse lumina selected pictos if present
    if (stateObj.ls) {
      const idNumbers = stateObj.ls.split(',');
      result.luminaSelectedPictos = idNumbers.map((idNumber: string) =>
        `picto-${idNumber}`
      );
    }

    // Parse picto selected pictos if present
    if (stateObj.ps) {
      const idNumbers = stateObj.ps.split(',');
      result.pictoSelectedPictos = idNumbers.map((idNumber: string) =>
        `picto-${idNumber}`
      );
    }

    // Parse selected character ID if present
    if (stateObj.ch !== undefined) {
      result.selectedCharacterId = Number(stateObj.ch);
    }

    // Parse selected skill IDs if present
    if (stateObj.sk) {
      result.selectedSkillIds = stateObj.sk.split(',').map((id: string) => Number(id));
    }

    // Parse comment if present
    if (typeof stateObj.c === 'string') {
      result.comment = stateObj.c;
    }

    // Parse build title if present
    if (typeof stateObj.t === 'string') {
      result.buildTitle = stateObj.t;
    }

    return result;
  } catch (error) {
    console.error('Error decoding state from URL:', error);
    return emptyState;
  }
};
