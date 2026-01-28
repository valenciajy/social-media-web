import Post from "./Post";
import PostSkeleton from "../skeletons/PostSkeleton";
import { POSTS } from "../../utils/db/dummy";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

const Posts = ({feedType, username, userId}) => {
	// const isLoading = false;

	const getPostsEndPoint = () => {
		switch (feedType) {
			case "forYou":
				return "/api/posts/all";
			case "following":
				return "/api/posts/following";
			case "posts":
				return `/api/posts/user/${userId}`;
			case "likes":
				return `/api/posts/likes/${userId}`;
			default:
				return "/api/posts/all";
		}
	}

	const POST_ENDPOINT = getPostsEndPoint();

	const {data:posts, isLoading, refetch, isRefetching} = useQuery({
		queryKey: ["posts", POST_ENDPOINT],
		queryFn: async () => {
			try {
				const res = await fetch(POST_ENDPOINT);
				const data = await res.json();

				console.log(data);

				if (!res.ok) {
					throw new Error(data.error);
				}
				if (Array.isArray(data)) return data;
				if (Array.isArray(data.posts)) return data.posts;
				if (Array.isArray(data.likedPosts)) return data.likedPosts;
				if (Array.isArray(data.followingPosts)) return data.followingPosts;
				if (Array.isArray(data.userPosts)) return data.userPosts;

				return [];
				
			} catch (error) {
				throw new Error(error.message);
			}
		} , 
	});

	useEffect(() => {
		refetch();
	}, [feedType, refetch, username]);

	return (
		<>
			{isLoading || isRefetching && (
				<div className='flex flex-col justify-center'>
					<PostSkeleton />
					<PostSkeleton />
					<PostSkeleton />
				</div>
			)}
			{!isLoading && posts?.length === 0 && <p className='text-center my-4'>No posts in this tab. Switch 👻</p>}
			{!isLoading && posts && (
				<div>
					{posts.map((post) => (
						<Post key={post._id} post={post} />
					))}
				</div>
			)}
		</>
	);
};
export default Posts;