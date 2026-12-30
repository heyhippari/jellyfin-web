import { UserApiUpdateUserRequest } from '@jellyfin/sdk/lib/generated-client/api/user-api';
import { getUserApi } from '@jellyfin/sdk/lib/utils/api/user-api';
import { useMutation } from '@tanstack/react-query';
import { useApi } from 'hooks/useApi';
import { queryClient } from 'utils/query/queryClient';
import { QUERY_KEY } from '@/hooks/api/useUser';
import { QUERY_KEY as USERS_QUERY_KEY } from '@/hooks/useUsers';

export const useUpdateUser = () => {
    const { api } = useApi();

    return useMutation({
        mutationFn: (params: UserApiUpdateUserRequest) => (
            getUserApi(api!)
                .updateUser(params)
        ),
        onSuccess: (_, params) => {
            void queryClient.invalidateQueries({
                queryKey: [QUERY_KEY, params.userId]
            });
            void queryClient.invalidateQueries({
                queryKey: [USERS_QUERY_KEY]
            });
        }
    });
};
