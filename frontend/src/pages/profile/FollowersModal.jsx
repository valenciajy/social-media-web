import React, { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import useFollow from "../../hooks/useFollow.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner";

const FollowersModal = ({ isOpen, onClose, username }) => {
  const dialogRef = useRef(null);
  const { follow, isPending } = useFollow();

  // Get the logged-in user
  const { data: authUser } = useQuery({ queryKey: ["authUser"] });

  // Fetch followers
  const { data: followers = [], isLoading } = useQuery({
    queryKey: ["followers", username],
    queryFn: async () => {
      if (!username) return [];
      const res = await fetch(`/api/users/followers/${username}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch followers");
      return data;
    },
    enabled: !!username && isOpen,
  });

  // Open or close the <dialog> when isOpen changes
  useEffect(() => {
    if (dialogRef.current) {
      if (isOpen) {
        dialogRef.current.showModal();
      } else {
        dialogRef.current.close();
      }
    }
  }, [isOpen]);

  return (
    <dialog ref={dialogRef} className="modal">
      <div className="modal-box border rounded-md border-gray-700 shadow-md max-h-[80vh] overflow-y-auto">
        <h3 className="font-bold text-lg my-3">Followers</h3>

        {isLoading ? (
          <LoadingSpinner size="md" />
        ) : followers.length === 0 ? (
          <p className="text-center text-slate-500 mt-4">
            You don’t have any followers yet.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {followers.map((user) => {
              const isFollowing = authUser?.following.includes(user._id);

              return (
                <div
                  key={user._id}
                  className="flex justify-between items-center gap-2 p-2 hover:bg-gray-800 rounded"
                >
                  <div className="flex items-center gap-3">
                    <div className="avatar w-10 rounded-full">
                      <img
                        src={user.profileImg || "/avatar-placeholder.png"}
                        alt={user.fullName}
                      />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-semibold">{user.fullName}</span>
                      <span className="text-sm text-slate-500">
                        @{user.username}
                      </span>
                    </div>
                  </div>

                  <button
                    className="btn btn-sm btn-outline rounded-full"
                    onClick={() => follow(user._id)}
                  >
                    {isPending ? (
                      <LoadingSpinner size="sm" />
                    ) : isFollowing ? (
                      "Following"
                    ) : (
                      "Follow"
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <form method="dialog" className="modal-backdrop">
          <button
            className="outline-none text-white mt-4"
            onClick={(e) => {
              e.preventDefault();
              onClose();
            }}
          >
            Close
          </button>
        </form>
      </div>
    </dialog>
  );
};

export default FollowersModal;
