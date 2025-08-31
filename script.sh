#!/bin/bash

# Check if directory is provided
if [ $# -ne 1 ]; then
    echo "Usage: $0 <directory>"
    exit 1
fi

target_dir="$1"
output_file="prompt.txt"

# Define patterns to exclude (modify as needed)
exclude_dirs=("node_modules" ".git" "__pycache__" "vendor" "dist" "build")
exclude_files=("script.sh" "echo.db-wal" "echo.db-shm" "echo.db" "*.log" "*.tmp" "*.bak" "*.swp" "*.o" "*.class" "prompt.txt" "package-lock.json" ".DS_Store")

# Verify target directory exists
if [ ! -d "$target_dir" ]; then
    echo "Error: Directory '$target_dir' does not exist."
    exit 1
fi

# Change to target directory
cd "$target_dir"

# Build find command with exclusions
find_cmd="find . -type f"

# Add directory exclusions
for pattern in "${exclude_dirs[@]}"; do
    find_cmd+=" -not -path '*/$pattern/*'"
done

# Add file exclusions
for pattern in "${exclude_files[@]}"; do
    find_cmd+=" -not -name '$pattern'"
done

# Count total files
echo "Counting files (this may take a moment for large directories)..."
total_files=$(eval "$find_cmd" | wc -l)
echo "Found $total_files files to process"

# Clear existing output file
> "$output_file"

# Initialize counter
processed=0
start_time=$(date +%s)

# Process files with progress
eval "$find_cmd" | while read -r file; do
    # Increment counter
    ((processed++))
    
    # Calculate percentage and estimated time
    percentage=$((processed * 100 / total_files))
    current_time=$(date +%s)
    elapsed=$((current_time - start_time))
    
    if [ $processed -gt 0 ]; then
        remaining=$(( (elapsed * (total_files - processed)) / processed ))
        time_display="ETA: ${remaining}s"
    else
        time_display=""
    fi
    
    # Show progress
    printf "Processing: %d/%d (%d%%) %s - %s\r" "$processed" "$total_files" "$percentage" "$time_display" "$file"
    
    # Print filename header
    echo "--- FILE: $file ---" >> "$output_file"
    # Append file content
    cat "$file" >> "$output_file" 2>/dev/null || echo "[ERROR: Could not read file]" >> "$output_file"
    # Add separation between files
    echo -e "\n" >> "$output_file"
done

# Calculate total time
end_time=$(date +%s)
total_time=$((end_time - start_time))

# Clear the progress line and show completion
echo -e "\nDone! Processed $processed files in ${total_time}s"
echo "Output saved to: $(pwd)/$output_file"
