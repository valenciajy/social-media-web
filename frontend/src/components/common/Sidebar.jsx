import { Link, useLocation } from "react-router-dom";
import { MdHomeFilled } from "react-icons/md";
import { IoNotifications } from "react-icons/io5";
import { FaUser } from "react-icons/fa";
import { BiLogOut } from "react-icons/bi";
import { BsEmojiSmile } from "react-icons/bs";
import XSvg from "../svgs/X";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { use } from "react";

const Sidebar = () => {

  const queryClient = useQueryClient();
  
  const {mutate, isPending, isError, error} = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      const data = await res.json()

      return data
    }, onSuccess: () => {
      toast.success('Logout successful')
      queryClient.invalidateQueries({queryKey: ['authUser']})
      // navigate('/login')
    }, onError: (error) => {
      toast.error(error.message)
    }
  })

  const {data} = useQuery({queryKey : ["authUser"]})

  const user = {
    fullName: "John Doe",
    username: "johndoe",
    profileImg: "/avatars/boy1.png",
  };

  const navItem = (to, icon, label) => {
    const isActive = location.pathname === to;

    return (
      <Link
        to={to}
        className={`flex items-center gap-4 px-4 py-3 rounded-full transition
        ${isActive ? "bg-base-300 font-semibold" : "hover:bg-base-300"}`}
      >
        {icon}
        <span className="hidden md:block">{label}</span>
      </Link>
    );
  };

  return (
    <aside className="w-20 md:w-64 border-r border-base-300 h-screen sticky top-0">
      <div className="flex flex-col h-full p-2">
        {/* Logo */}

        <div className="flex justify-start mt-3 mb-4 px-4">
        <BsEmojiSmile size={28} className="cursor-pointer" />
        </div>


        {/* Navigation */}
        <nav className="flex flex-col gap-2">
          {navItem("/", <MdHomeFilled size={28} />, "Home")}
          {navItem("/notifications", <IoNotifications size={24} />, "Notifications")}
          {navItem(`/profile/${data.username}`, <FaUser size={22} />, "Profile")}
        </nav>

        {/* User Card */}
        <div className="mt-auto p-3 rounded-xl hover:bg-base-300 transition cursor-pointer">
          <div className="flex items-center gap-3">
            <div className="avatar">
              <div className="w-10 rounded-full">
                <img src={data.profileImg || "/avatar-placeholder.png"} />
              </div>
            </div>

            <div className="hidden md:flex flex-1 justify-between items-center">
              <div>
                <p className="font-semibold text-sm truncate">{data.fullName}</p>
                <p className="text-xs text-base-content/60">@{data.username}</p>
              </div>
              <BiLogOut className="cursor-pointer" 
              onClick={(e) => {
                e.preventDefault();
                mutate()
              }}/>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
