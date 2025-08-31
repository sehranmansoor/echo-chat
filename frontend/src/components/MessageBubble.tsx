import { type IMessage } from '../types';

const formatMessageTime = (timestamp: number | undefined) =>
	timestamp ?
	new Date(timestamp).toLocaleTimeString('en-US', {
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
	}): ''

const MessageBubble = ({ message, isOwnMessage }: { message: IMessage, isOwnMessage: boolean }) => {
	return (
		<div className={`p-3 rounded-lg max-w-xs lg:max-w-md ${isOwnMessage ? 'ml-auto bg-indigo-600 text-white' : 'bg-gray-700 text-white'} mb-3`}>
			<div className="flex items-start justify-between">
				<div className="flex items-center">
					{isOwnMessage && (
						<div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white font-medium mr-2 text-xs">
							{message.sender && message.sender.charAt(0)}
						</div>
					)}
					<div>
						{isOwnMessage && (
							<p className="text-xs font-medium mb-1">
								{message.sender}
							</p>
						)}
						<p className="text-sm">{message.content}</p>
					</div>
				</div>

				{isOwnMessage && (
					<div className="w-2 h-2 rounded-full ml-2 flex-shrink-0 mt-1 bg-green-500" title="Delivered"></div>
				)}
			</div>

			<div className={`text-xs mt-2 ${isOwnMessage ? 'text-indigo-200' : 'text-gray-400'} text-right`}>
				{formatMessageTime(message.timestamp)}
			</div>
		</div>
	);
};

export default MessageBubble;
