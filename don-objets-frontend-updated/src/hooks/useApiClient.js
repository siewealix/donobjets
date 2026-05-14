import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/apiClient";
import { useAuth } from "./useAuth";

export function useApiClient() {
  const navigate = useNavigate();

  const {
    accessToken,
    refreshAccessToken,
    setAccessToken,
    setUser
  } = useAuth();

  async function request(path, options = {}) {
    try {
      return await apiRequest(path, {
        ...options,
        accessToken,
        retry: false
      });
    } catch (error) {
      if (error.status !== 401 || error.retry) {
        throw error;
      }

      try {
        const newAccessToken = await refreshAccessToken();

        return await apiRequest(path, {
          ...options,
          accessToken: newAccessToken,
          retry: true
        });
      } catch {
        setAccessToken(null);
        setUser(null);

        navigate("/connexion", {
          replace: true,
          state: {
            message: "Votre session a expiré. Veuillez vous reconnecter."
          }
        });

        throw new Error("Votre session a expiré. Veuillez vous reconnecter.");
      }
    }
  }

  return { request };
}