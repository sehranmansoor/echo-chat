import { useState, useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { useUserStore } from '../store/userStore';
import useChatStore from '../store/chatStore';
import type { IMessage } from '../types';
import ReadReceipt from './ReadReceipt';

const MessageArea = ({ messages, sendMessage }: { messages: { [userID: string]: IMessage[] }, sendMessage: (message: IMessage) => boolean }) => {
	const { user } = useUserStore();
	const messageEndRef = useRef<HTMLDivElement>(null);
	const { typingUsers, selectedChat } = useChatStore();
	const [isSelectedUserTyping, setIsSelectedUserTyping] = useState(false);

	useEffect(() => {
		messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
		sendMessage({
			type: "read-receipt",
			id: Date.now().toString(),
			sender: user?.id,
			recipient: selectedChat ? selectedChat[0] : undefined
		})
	}, []);

	if (!selectedChat) {
		return (
			<div className="flex-1 flex items-center justify-center bg-gray-800">
				<div className="text-gray-400 text-center">
					<h3 className="text-xl mb-2">Select a conversation</h3>
					<p>Choose a user from the sidebar to start chatting</p>
				</div>
			</div>
		);
	}

	if (!messages[selectedChat[0]] || messages[selectedChat[0]].length === 0) {
		return (
			<div className="flex-1 flex items-center justify-center bg-gray-800">
				<div className="text-gray-400 text-center">
					<h3 className="text-xl mb-2">No messages</h3>
					<p>Start a conversation by typing a message</p>
				</div>
			</div>
		);
	}
	const filteredMessages = messages[selectedChat[0]]

	useEffect(() => {
		typingUsers.includes(selectedChat[0])
			? setIsSelectedUserTyping(true)
			: setIsSelectedUserTyping(false)
	}, [typingUsers]);

	return (
		<div className="flex-1 overflow-y-auto bg-gray-800 p-4">
			<div className="space-y-4">
				{filteredMessages.map((message) => {
					if (message.type === "text") {
						return <MessageBubble
							key={message.id}
							message={message}
							isOwnMessage={message.sender === user?.id}
						/>
					} else if (message.type === "read-receipt") {
						return <ReadReceipt />
					}
				})
				}

				{isSelectedUserTyping && <TypingIndicator />}

				<div ref={messageEndRef} />
			</div>
		</div>
	);
};

export default MessageArea;
