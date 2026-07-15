/**
 * Google Drive API Client-Side Helper using Implicit OAuth 2.0 Flow
 * Stored with Least Privilege scope: 'https://www.googleapis.com/auth/drive.file'
 * This allows reading and writing files created by this application.
 */

export interface GDriveState {
  accessToken: string | null;
  clientId: string | null;
  fileId: string | null;
  isConnected: boolean;
  isSaving: boolean;
  isLoading: boolean;
  error: string | null;
}

// Key used to store user's custom Google Client ID in LocalStorage so they don't lose it
const CLIENT_ID_KEY = "gdrive_client_id";
const FILE_ID_KEY = "gdrive_file_id";

export const getSavedClientId = (): string | null => {
  return localStorage.getItem(CLIENT_ID_KEY);
};

export const saveClientIdSetting = (clientId: string) => {
  localStorage.setItem(CLIENT_ID_KEY, clientId);
};

export const removeClientIdSetting = () => {
  localStorage.removeItem(CLIENT_ID_KEY);
  localStorage.removeItem(FILE_ID_KEY);
};

export const getSavedFileId = (): string | null => {
  return localStorage.getItem(FILE_ID_KEY);
};

export const saveFileIdSetting = (fileId: string) => {
  localStorage.setItem(FILE_ID_KEY, fileId);
};

/**
 * Generates Google OAuth Authorisation Redirect URL
 */
export const getOAuthUrl = (clientId: string, redirectUri: string): string => {
  const scope = "https://www.googleapis.com/auth/drive.file";
  const authUrl = "https://accounts.google.com/o/oauth2/v2/auth";
  
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "token",
    scope: scope,
    include_granted_scopes: "true",
    state: "gdrive-auth",
    prompt: "consent"
  });

  return `${authUrl}?${params.toString()}`;
};

/**
 * Extracts access token from URL hash if present
 */
export const extractAccessTokenFromHash = (): string | null => {
  if (!window.location.hash) return null;
  
  const hash = window.location.hash.substring(1);
  const params = new URLSearchParams(hash);
  const accessToken = params.get("access_token");
  
  // Clean up hash from URL bar
  if (accessToken) {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  
  return accessToken;
};

/**
 * Search for portfolio_data.json in user's Google Drive
 */
export const findPortfolioFileInDrive = async (accessToken: string): Promise<string | null> => {
  try {
    const response = await fetch(
      "https://www.googleapis.com/drive/v3/files?q=name='portfolio_data.json' and trashed=false&fields=files(id,name)",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to query Google Drive files: ${response.statusText}`);
    }

    const data = await response.json();
    if (data.files && data.files.length > 0) {
      return data.files[0].id;
    }
    return null;
  } catch (error) {
    console.error("Error finding file in Google Drive:", error);
    throw error;
  }
};

/**
 * Read the content of portfolio_data.json from Google Drive by ID
 */
export const downloadPortfolioFromDrive = async (accessToken: string, fileId: string): Promise<any> => {
  try {
    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to download portfolio file: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error downloading file from Google Drive:", error);
    throw error;
  }
};

/**
 * Save portfolio data to Google Drive.
 * If fileId is present, we perform an UPDATE (PATCH).
 * If fileId is null, we CREATE a new file (POST).
 */
export const uploadPortfolioToDrive = async (
  accessToken: string,
  data: any,
  fileId: string | null
): Promise<string> => {
  try {
    const stringifiedData = JSON.stringify(data, null, 2);

    if (fileId) {
      // 1. UPDATE file content
      const updateResponse = await fetch(
        `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: stringifiedData,
        }
      );

      if (!updateResponse.ok) {
        throw new Error(`Failed to update portfolio data: ${updateResponse.statusText}`);
      }

      return fileId;
    } else {
      // 2. CREATE a new file metadata
      const createMetaResponse = await fetch(
        "https://www.googleapis.com/drive/v3/files",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: "portfolio_data.json",
            mimeType: "application/json",
          }),
        }
      );

      if (!createMetaResponse.ok) {
        throw new Error(`Failed to create portfolio file metadata: ${createMetaResponse.statusText}`);
      }

      const fileMeta = await createMetaResponse.json();
      const newFileId = fileMeta.id;

      // 3. UPLOAD content to the newly created file
      const uploadResponse = await fetch(
        `https://www.googleapis.com/upload/drive/v3/files/${newFileId}?uploadType=media`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: stringifiedData,
        }
      );

      if (!uploadResponse.ok) {
        throw new Error(`Failed to upload initial portfolio data: ${uploadResponse.statusText}`);
      }

      return newFileId;
    }
  } catch (error) {
    console.error("Error uploading file to Google Drive:", error);
    throw error;
  }
};
