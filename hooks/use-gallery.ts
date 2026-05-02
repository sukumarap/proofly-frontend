import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import { apiClient } from "@/lib/api";
import type { Gallery, Selection } from "@/types";

export function useGallery(token: string, selectorSessionId: string | null) {
  const { data, error, isLoading, mutate } = useSWR<Gallery>(
    token ? [`/v1/invites/${token}`, selectorSessionId] : null,
    ([url, sessionId]) => {
      const fullUrl = sessionId ? `${url}?selector_session_id=${sessionId}` : url;
      return apiClient.public.get<Gallery>(fullUrl);
    }
  );

  const { trigger: toggleSelection } = useSWRMutation(
    token && selectorSessionId ? `/v1/invites/${token}/selections` : null,
    async (url: string, { arg }: { arg: { photoId: string; isSelected: boolean } }) => {
      return apiClient.public.post<Selection>(url, {
        selector_session_id: selectorSessionId,
        photo_id: arg.photoId,
        is_selected: arg.isSelected,
      });
    },
    {
      revalidate: false,
      populateCache: false,
    }
  );

  const { trigger: submitSelections, isMutating: isSubmitting } = useSWRMutation(
    token && selectorSessionId ? `/v1/invites/${token}/submit?selector_session_id=${selectorSessionId}` : null,
    async (url: string) => {
      return apiClient.public.post(url);
    }
  );

  const { trigger: verifyPasscode, isMutating: isVerifyingPasscode } = useSWRMutation(
    token && selectorSessionId ? `/v1/invites/${token}/verify-passcode` : null,
    async (url: string, { arg }: { arg: { passcode: string } }) => {
      return apiClient.public.post<{ verified: boolean; message: string }>(url, {
        selector_session_id: selectorSessionId,
        passcode: arg.passcode,
      });
    },
    {
      onSuccess: async () => {
        await mutate();
      },
    },
  );

  return {
    gallery: data,
    error,
    isLoading,
    toggleSelection,
    submitSelections,
    isSubmitting,
    verifyPasscode,
    isVerifyingPasscode,
    mutate,
  };
}
