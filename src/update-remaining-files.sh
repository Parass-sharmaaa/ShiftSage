
#!/bin/bash

# This is a script to update all remaining files with the import error
# You can run this script to fix remaining imports

# Find all files with '@/contexts/AuthContext' and replace with '@/contexts/auth'
find src -type f -name "*.tsx" -o -name "*.ts" | xargs sed -i 's|@/contexts/AuthContext|@/contexts/auth|g'

echo "All imports updated successfully!"
