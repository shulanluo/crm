#!/bin/bash
echo "开始恢复项目文件..."
echo "已恢复:"
echo "  ✓ frontend/vite.config.mjs"
echo "  ✓ frontend/index.html"
echo "  ✓ frontend/src/main.jsx"
echo "  ✓ frontend/src/modules/ChatAssistant.jsx"
echo "  ✓ frontend/src/modules/RightPanel.jsx"
echo ""
echo "待恢复文件列表:"
cat /tmp/file_list.txt | grep -v "ChatAssistant\|RightPanel\|vite.config\|index.html\|main.jsx" | while read file; do
  echo "  - $file"
done
