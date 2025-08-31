const Loading = () => {
	return (
		<div>
			<div className="flex items-center justify-center h-screen bg-gray-800 text-white">
				<div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-gray-700"></div>
				<div className="text-center">
					<h1 className="text-xl font-bold">Loading...</h1>
					<p className="text-lg">Please wait</p>
				</div>
			</div>
		</div>
	)
}

export default Loading
