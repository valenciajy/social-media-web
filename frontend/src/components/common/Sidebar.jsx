import { Link, useLocation } from "react-router-dom";
import { MdHomeFilled } from "react-icons/md";
import { IoNotifications } from "react-icons/io5";
import { FaUser } from "react-icons/fa";
import { BiLogOut } from "react-icons/bi";
import { BsEmojiSmile } from "react-icons/bs";
import XSvg from "../svgs/X";

const Sidebar = () => {
  const location = useLocation();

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
          {navItem(`/profile/${user.username}`, <FaUser size={22} />, "Profile")}
        </nav>

        {/* User Card */}
        <div className="mt-auto p-3 rounded-xl hover:bg-base-300 transition cursor-pointer">
          <div className="flex items-center gap-3">
            <div className="avatar">
              <div className="w-10 rounded-full">
                <img src={user.profileImg} />
              </div>
            </div>

            <div className="hidden md:flex flex-1 justify-between items-center">
              <div>
                <p className="font-semibold text-sm truncate">{user.fullName}</p>
                <p className="text-xs text-base-content/60">@{user.username}</p>
              </div>
              <BiLogOut className="cursor-pointer" />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
