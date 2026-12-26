#!/bin/bash
#
# Mustache Convention Validator
#
# Validates that all files containing mustache placeholders use the .mustache extension.
# This script checks both the scaffold repo root and template directories.
#
# Usage:
#   ./validate-mustache-convention.sh [--fix]
#
# Options:
#   --fix   Show recommendations for fixing violations (non-destructive)
#
# Exit codes:
#   0  All files follow the convention
#   1  Violations found (files with {{ }} but no .mustache extension)
#   2  Usage error

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FIX_MODE=false

# Parse arguments
if [[ "$1" == "--fix" ]]; then
  FIX_MODE=true
fi

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Determine which scaffold we're in
if [[ -f "$SCRIPT_DIR/block-plugin-scaffold/MUSTACHE_CONVENTION.md" ]]; then
  SCAFFOLD_TYPE="both"
  PLUGIN_SCAFFOLD="$SCRIPT_DIR/block-plugin-scaffold"
  THEME_SCAFFOLD="$SCRIPT_DIR/block-theme-scaffold"
elif [[ -f "$SCRIPT_DIR/MUSTACHE_CONVENTION.md" && -d "$SCRIPT_DIR/plugin-template" ]]; then
  SCAFFOLD_TYPE="plugin"
  PLUGIN_SCAFFOLD="$SCRIPT_DIR"
  THEME_SCAFFOLD=""
elif [[ -f "$SCRIPT_DIR/MUSTACHE_CONVENTION.md" && -d "$SCRIPT_DIR/theme-template" ]]; then
  SCAFFOLD_TYPE="theme"
  PLUGIN_SCAFFOLD=""
  THEME_SCAFFOLD="$SCRIPT_DIR"
else
  echo -e "${RED}Error: Could not determine scaffold type${NC}"
  echo "This script must be run from a scaffold root directory"
  exit 2
fi

VIOLATIONS_FOUND=false

# Function to validate a directory
validate_directory() {
  local dir="$1"
  local template_dir="$2"
  local is_scaffold_root="$3"

  if [[ ! -d "$dir" ]]; then
    return
  fi

  local mustacheignore_file="$dir/.mustacheignore"
  if [[ ! -f "$mustacheignore_file" ]]; then
    return
  fi

  # Build find exclude patterns from .mustacheignore
  local exclude_patterns=()
  while IFS= read -r line; do
    # Skip comments and empty lines
    [[ "$line" =~ ^[[:space:]]*# ]] && continue
    [[ -z "$line" ]] && continue
    # Remove trailing slash
    line="${line%/}"
    exclude_patterns+=("-not" "-path" "*/$line" "-not" "-path" "*/$line/*")
  done < "$mustacheignore_file"

  # Find files with mustache variables but without .mustache extension
  local violations=()

  if [[ ${#exclude_patterns[@]} -eq 0 ]]; then
    # No exclusions
    while IFS= read -r file; do
      violations+=("$file")
    done < <(find "$dir" -type f ! -name "*.mustache" ! -path "*/.git/*" ! -path "*/node_modules/*" ! -path "*/vendor/*" -exec grep -l "{{" {} \; 2>/dev/null)
  else
    # With exclusions
    while IFS= read -r file; do
      violations+=("$file")
    done < <(find "$dir" -type f ! -name "*.mustache" ! -path "*/.git/*" ! -path "*/node_modules/*" ! -path "*/vendor/*" "${exclude_patterns[@]}" -exec grep -l "{{" {} \; 2>/dev/null)
  fi

  if [[ ${#violations[@]} -gt 0 ]]; then
    VIOLATIONS_FOUND=true

    if [[ "$is_scaffold_root" == "true" ]]; then
      echo -e "${RED}✗ Mustache convention violations in $template_dir:${NC}"
    else
      echo -e "${RED}✗ Mustache convention violations:${NC}"
    fi

    for file in "${violations[@]}"; do
      local rel_path="${file#$dir/}"
      echo -e "  ${RED}✗${NC} $rel_path"

      if [[ "$FIX_MODE" == true ]]; then
        local new_name="${file}.mustache"
        local new_rel_path="${new_name#$dir/}"
        echo -e "    ${YELLOW}→ Rename to: $new_rel_path${NC}"
        echo -e "    ${YELLOW}→ Command: git mv '$rel_path' '$new_rel_path'${NC}"
      fi
    done
    echo
  fi
}

# Run validation
echo -e "${YELLOW}Validating mustache convention...${NC}\n"

if [[ "$SCAFFOLD_TYPE" == "both" || "$SCAFFOLD_TYPE" == "plugin" ]]; then
  if [[ -d "$PLUGIN_SCAFFOLD" ]]; then
    echo "Checking plugin scaffold..."
    validate_directory "$PLUGIN_SCAFFOLD/plugin-template" "plugin-template" "true"
  fi
fi

if [[ "$SCAFFOLD_TYPE" == "both" || "$SCAFFOLD_TYPE" == "theme" ]]; then
  if [[ -d "$THEME_SCAFFOLD" ]]; then
    echo "Checking theme scaffold..."
    validate_directory "$THEME_SCAFFOLD/theme-template" "theme-template" "true"
  fi
fi

# Print summary
echo ""
if [[ "$VIOLATIONS_FOUND" == false ]]; then
  echo -e "${GREEN}✓ All files follow the mustache convention${NC}"
  exit 0
else
  echo -e "${RED}✗ Convention violations found${NC}"
  if [[ "$FIX_MODE" == false ]]; then
    echo -e "\nRun with ${YELLOW}--fix${NC} flag to see recommended changes"
  fi
  exit 1
fi
