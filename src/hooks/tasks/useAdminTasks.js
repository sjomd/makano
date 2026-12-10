import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAdminTask,
  deleteAdminTask,
  getAdminTasks,
  getTaskTeamMembers,
  updateAdminTask,
  updateAdminTaskStatus,
} from "@/features/admin/tasks/tasksAPI";

export function useAdminTasks(userId, canManage, isTaskStaff) {
  const queryClient = useQueryClient();
  const tasksQuery = useQuery({
    queryKey: ["adminTasks", userId],
    queryFn: getAdminTasks,
    enabled: Boolean(userId && isTaskStaff),
  });
  const teamQuery = useQuery({
    queryKey: ["taskTeamMembers", userId],
    queryFn: getTaskTeamMembers,
    enabled: Boolean(userId && canManage),
  });

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["adminTasks", userId] });
  };

  const createMutation = useMutation({ mutationFn: createAdminTask, onSuccess: refresh });
  const updateMutation = useMutation({ mutationFn: updateAdminTask, onSuccess: refresh });
  const statusMutation = useMutation({ mutationFn: updateAdminTaskStatus, onSuccess: refresh });
  const deleteMutation = useMutation({ mutationFn: deleteAdminTask, onSuccess: refresh });

  return {
    tasks: tasksQuery.data ?? [],
    members: teamQuery.data ?? [],
    isLoading: tasksQuery.isLoading || (canManage && teamQuery.isLoading),
    isError: tasksQuery.isError || (canManage && teamQuery.isError),
    error: tasksQuery.error || teamQuery.error,
    createTask: createMutation.mutateAsync,
    updateTask: updateMutation.mutateAsync,
    updateStatus: statusMutation.mutateAsync,
    deleteTask: deleteMutation.mutateAsync,
    isMutating: createMutation.isPending || updateMutation.isPending || statusMutation.isPending || deleteMutation.isPending,
  };
}
