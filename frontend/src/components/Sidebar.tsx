import { useState, useEffect } from 'react';
import { type IUser } from '../types';
import useChatStore from '../store/chatStore';
import { useUserStore } from '../store/userStore';
import Loading from './Loading';
import { API_URL } from '../config';

const Sidebar = ({ isConnected }: { isConnected: boolean }) => {
	const { user } = useUserStore();

	const [users, setUsers] = useState<IUser[]>([]);
	const [searchTerm, setSearchTerm] = useState('');
	const { selectedChat, selectChat } = useChatStore();

	useEffect(() => {
		const url = `${API_URL}/api/users`;
		(async () => {
			try {
				const usersData = await fetch(url);
				const userList: IUser[] = await usersData.json();

				if (!user) return;

				setUsers(userList.filter(u => u.username !== user.username));
			} catch (error) {
				console.error('Failed to fetch users:', error);
			}
		})()
	}, []);

	const filteredUsers = users.filter(user =>
		user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
		user.alias.toLowerCase().includes(searchTerm.toLowerCase())
	);
	if (!user) return <Loading />

	return (
		<div className="w-72 bg-gray-900 border-r border-gray-700 flex flex-col h-full">
			<div className="p-4 border-b border-gray-700">
				<h2 className="text-lg font-semibold mb-3 text-white flex items-center">
					<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
					</svg>
					Contacts
				</h2>
				<div className="relative">
					<input
						type="text"
						placeholder="Search users..."
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						className="w-full bg-gray-800 text-white rounded-md pl-10 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-200"
					/>
					<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
					</svg>
				</div>
			</div>

			<div className="flex-1 overflow-y-auto">
				<div className="p-2">
					{filteredUsers.length > 0 ? (
						filteredUsers.map((user) => (
							<div
								key={user.id}
								onClick={() => selectChat(user.id, user.alias)}
								className={`p-3 rounded-md cursor-pointer mb-1 transition-all duration-200 ${selectedChat && selectedChat[0] === user.id
									? 'bg-indigo-600 text-white shadow-md'
									: 'bg-gray-800 hover:bg-gray-700 text-white'
									}`}
							>
								<div className="flex items-center">
									<div className="relative mr-3">
										<div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white font-medium">
											{user.alias.charAt(0)}
										</div>
										<div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-gray-900 ${user.online ? 'bg-green-500' : 'bg-gray-500'}`}></div>
									</div>
									<div className="flex-1 min-w-0">
										<div className="flex items-center justify-between">
											<p className="font-medium truncate">{user.alias}</p>
										</div>
										<div className="flex items-center justify-between">
											<p className="text-xs text-gray-400 truncate">@{user.username}</p>
										</div>
									</div>
								</div>
							</div>
						))
					) : (
						<div className="text-center py-8 text-gray-400">
							<svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
							</svg>
							<p>No users found</p>
							<p className="text-xs mt-1">Try a different search term</p>
						</div>
					)}
				</div>
			</div>

			<div className="p-4 border-t border-gray-700 bg-gray-850">
				<div className="flex items-center justify-between">
					<div className="flex items-center">
						<div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-medium mr-3">
							{user.alias ? user.alias.charAt(0) : ""}
						</div>
						<div>
							<p className="font-medium text-sm">{user?.alias}</p>
							<p className="text-xs text-gray-400">{isConnected ? "Online" : "Offline"}</p>
						</div>
					</div>
				</div>
			</div>
		</div>);
};

export default Sidebar;
