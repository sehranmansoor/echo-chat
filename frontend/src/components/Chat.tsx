import { useState, useCallback, useEffect } from 'react';
import Sidebar from './Sidebar';
import MessageArea from './MessageArea';
import { type IMessage, type IUser } from '../types';
import { useUserStore } from '../store/userStore';
import { useWebSocket } from '../hooks/useWebSocket';
import useChatStore from '../store/chatStore';
import Loading from './Loading';
import Error from './Error';
import { useNavigate } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { API_URL } from '../config';

const Chat = () => {
	const navigate = useNavigate();
	const { user, setUser, isLoading, setIsLoading, error, setError } = useUserStore();
	useEffect(() => {
		console.log("useeffect")
		if (!user) {
			(async () => {
				try {
					setIsLoading(true); setError('');
					const userData = await fetch(
						`${API_URL}/userid`,
						{
							method: 'GET',
							credentials: 'include',
							headers: {
								'Content-Type': 'application/json',
							},
						},
					);
					const user: IUser = await userData.json();
					setUser(user);
					setIsLoading(false);
				} catch (error) {
					setError('Failed to authenticate user');
					setIsLoading(false);
				}
			})()
		}
	}, [])

	const [inputMessage, setInputMessage] = useState('');
	const { selectedChat, addTypingUser, removeTypingUser } = useChatStore();
	const [storedMessages, setStoredMessages] = useLocalStorage<{
		[userID: string]: IMessage[];
	}>("chat-messages", {});
	const [messages, setMessages] = useState<{ [userID: string]: IMessage[] }>(storedMessages)

	const addMessage = useCallback((message: IMessage, own?: boolean) => {
		switch (message.type) {
			case "text":
				setMessages((p) => {
					let key: string;
					if (own) {
						key = message.recipient as string;
					} else {
						key = message.sender as string;
					}
					if (key) {
						const existingMessages = p[key] || [];
						const newMessages = [
							...existingMessages,
							message
						];
						setStoredMessages(p => {
							return {
								...p,
								[key]: newMessages
							}
						});
						return {
							...p,
							[key]: newMessages,
						};
					}
					return p;
				});
				break;
			case "read-receipt":
				setMessages((p) => {
					let key: string;
					if (own) {
						key = message.recipient as string
					} else {
						key = message.sender as string
					}
					if (key) {
						const existingMessages = p[key] || [];
						const filteredMessages = existingMessages.filter(
							(message) => message.type !== "read-receipt",
						);
						const newMessages = {
							...p,
							[key]: [...filteredMessages, message],
						};
						setStoredMessages(newMessages);
						return newMessages;
					}
					return p;
				});
				break;
			case "typing":
				if (message.isTyping && message.sender) {
					addTypingUser(message.sender)
				} else if (!message.isTyping && message.sender) {
					removeTypingUser(message.sender)
				}
				break;
			default:
				console.log("Unknown message type:", message.type);
		}
	}, []);

	const clearChatHistory = useCallback(() => {
		setMessages((p) => {
			let updated = { ...p };
			if (selectedChat) {
				delete updated[selectedChat[0]];
			}
			setStoredMessages(updated);
			return updated;
		});
	}, [selectedChat]);


	const {
		sendMessage,
		onMessage,
		disconnect,
		isConnected,
	} = useWebSocket();

	const handleSendMessage = useCallback(() => {
		if (inputMessage.trim() && selectedChat) {
			const message: IMessage = {
				id: Date.now().toString(),
				type: 'text',
				sender: user?.id,
				recipient: selectedChat[0],
				content: inputMessage.trim(),
				timestamp: Date.now()
			};

			if (sendMessage(message)) {
				addMessage(message, true)
				setInputMessage('');
			}
		}
	}, [inputMessage, selectedChat, sendMessage]);

	const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			handleSendMessage();
		}
	}, [handleSendMessage]);

	const handleTyping = useCallback((isTyping: boolean) => {
		if (selectedChat) {
			sendMessage({
				id: Date.now().toString(),
				type: 'typing',
				sender: user?.id,
				recipient: selectedChat[0],
				isTyping
			});
		}
	}, [selectedChat, sendMessage]);

	useEffect(() => {
		let typingTimeout: NodeJS.Timeout;

		if (inputMessage) {
			handleTyping(true);

			typingTimeout = setTimeout(() => {
				handleTyping(false);
			}, 1000);
		} else {
			handleTyping(false);
		}

		return () => {
			if (typingTimeout) {
				clearTimeout(typingTimeout);
			}
		};
	}, [inputMessage, handleTyping]);

	useEffect(() => {
		onMessage((message) => {
			console.log(message)
			addMessage(message)
		})
		return () => {
			disconnect()
		}
	}, [])

	if (isLoading) return <Loading />
	if (error) {
		navigate('/login')
		return <Error />
	}

	return (
		<>
			<nav className="flex items-center justify-between h-16 px-6 bg-gray-900 border-b border-gray-700">
				<div className="flex items-center">
					<div
						className={`w-3 h-3 rounded-full mr-3 ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}
						title={isConnected ? 'Connected' : 'Disconnected'}
					></div>
					<div className="flex flex-col">
						<h2 className="text-lg font-semibold leading-tight">{user?.alias}</h2>
						<span className="text-xs text-gray-400">@{user?.username}</span>
					</div>
				</div>

				<div className="flex items-center space-x-4">
					<span className="text-gray-300">Welcome, {user?.alias}</span>
					<button
						onClick={() => clearChatHistory()}
						className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-md text-sm transition-colors duration-200 flex items-center"
					>
						<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
						</svg>
						Logout
					</button>
				</div>
			</nav>

			<div className="flex h-[calc(100vh-4rem)] bg-gray-800 text-white">
				<Sidebar isConnected={isConnected} />

				<main className="flex flex-col flex-1">
					{selectedChat ? (
						<>
							<div className="p-4 border-b border-gray-700 bg-gray-800">
								<div className="flex items-center">
									<h3 className="text-lg font-medium">{selectedChat[1]}</h3>
								</div>
							</div>

							<MessageArea messages={messages} sendMessage={sendMessage} />

							<div className="p-4 border-t border-gray-700 bg-gray-800 mt-auto">
								<div className="flex items-center">
									<input
										type="text"
										value={inputMessage}
										onChange={(e) => setInputMessage(e.target.value)}
										onKeyDown={handleKeyPress}
										placeholder="Type a message..."
										className="flex-1 bg-gray-700 text-white rounded-l-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-200"
									/>
									<button
										onClick={handleSendMessage}
										disabled={!inputMessage.trim()}
										className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-3 rounded-r-md transition-colors duration-200 flex items-center"
									>
										<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
										</svg>
										<span className="ml-1">Send</span>
									</button>
								</div>
							</div>
						</>
					) : (
						<div className="flex flex-1 items-center justify-center bg-gray-800">
							<div className="text-center p-8 max-w-md mx-auto">
								<div className="bg-gray-700 p-6 rounded-full inline-flex items-center justify-center mb-4">
									<svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
									</svg>
								</div>
								<h3 className="text-xl font-semibold mb-2">No Chat Selected</h3>
								<p className="text-gray-400">Select a conversation from the sidebar to start messaging</p>
							</div>
						</div>
					)}
				</main>
			</div>
		</>
	);
};

export default Chat;
