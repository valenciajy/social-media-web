import { useState } from "react";
import CreatePost from "./CreatePost";
import Posts from "../../components/common/Posts";

const HomePage = () => {
  const [feedType, setFeedType] = useState("forYou");

  return (
    <main className="flex-1 min-h-screen border-r border-base-300">
      {/* Header */}
      <div className="sticky top-0 bg-base-100 z-10 border-b border-base-300">
        <div className="flex">
          {["forYou", "following"].map((item) => (
            <button
              key={item}
              onClick={() => setFeedType(item)}
              className={`flex-1 py-4 text-center transition relative
                ${feedType === item ? "font-semibold" : "text-base-content/60"}`}
            >
              {item === "forYou" ? "For you" : "Following"}

              {feedType === item && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-1 bg-primary rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Create Post */}
      <CreatePost />

      {/* Feed */}
      <Posts feedType={feedType} />
    </main>
  );
};

export default HomePage;
