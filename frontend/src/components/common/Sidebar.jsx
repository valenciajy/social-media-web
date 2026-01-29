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
import { useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";

const Sidebar = () => {

  const queryClient = useQueryClient();

  const [isOpen, setIsOpen] = useState(false);
  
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
        <span className="">{label}</span>
      </Link>
    );
  };

  return (
    <>
    {/* Mobile menu button */}
    <button
  className="md:hidden fixed top-3 left-2 z-50
             flex items-center justify-center
             w-10 h-10 rounded-full
             bg-black text-white
             shadow-lg"
      onClick={() => setIsOpen(true)}
    >
      <FiMenu size={24} />
    </button>

    {/* Mobile overlay */}
    {isOpen && (
      <div
        className="fixed inset-0 bg-black/50 z-40 md:hidden"
        onClick={() => setIsOpen(false)}
      />
    )}

    <aside className={`
      fixed md:static top-0 left-0 z-50 h-screen
      w-64 border-r border-base-300 bg-base-100
      transform transition-transform duration-300
      ${isOpen ? "translate-x-0" : "-translate-x-full"}
      md:translate-x-0
    `}>
      
      <div className="flex flex-col h-full p-2">
        {/* Logo */}

      <div className="flex flex-col mt-3 mb-4 px-4">
        <div className="flex items-center">
          <BsEmojiSmile size={28} className="cursor-pointer" />
          <h1 className="font-bold text-2xl ml-2">Welcome</h1>
        </div>

        <p className="text-sm text-gray-400 ml-9 mt-1">
          Feel free to post anything
        </p>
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

            <div className="md:flex flex-1 justify-between items-center">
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
    </>
  );
};

export default Sidebar;
