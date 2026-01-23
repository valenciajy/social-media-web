import toast from "react-hot-toast";
import { useMutation } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";

const useFollow = () => {
    const queryClient = useQueryClient();

    const { mutate:follow, isPending } = useMutation({
        mutationFn: async (id) => {
            try {
                const res = await fetch(`/api/users/follow/${id}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                })
                const data = await res.json()
                if (!res.ok) {
                    throw new Error(data.error)
                }
                return data
            } catch (error) {
                throw new Error(error.message)
            }

        }, 
        onSuccess: () => {
            toast.success('Followed successfully')
            Promise.all([
                queryClient.invalidateQueries({ queryKey: ['suggestedUsers'] }),
                queryClient.invalidateQueries({ queryKey: ['authUser'] }),
            ])
        },
        onError: (error) => {
            toast.error(error.message)
        }

    })

    return { follow, isPending }
}

export default useFollow;