#!/bin/bash

# Multi-Language Dictionary - Cross-Platform Migration Script
# 
# This script provides a simple migration solution for Unix-like systems
# (Linux, macOS, WSL) with the same functionality as the Windows PowerShell script.

set -e  # Exit on any error

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

# Default values
RESET_DB=false
SKIP_ADMIN=false
ADMIN_USER="admin"
ADMIN_PASS="admin123"
VERBOSE=false
QUICK_MODE=false

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --reset-db)
            RESET_DB=true
            shift
            ;;
        --skip-admin)
            SKIP_ADMIN=true
            shift
            ;;
        --admin-user=*)
            ADMIN_USER="${1#*=}"
            shift
            ;;
        --admin-pass=*)
            ADMIN_PASS="${1#*=}"
            shift
            ;;
        --verbose)
            VERBOSE=true
            shift
            ;;
        --quick)
            QUICK_MODE=true
            shift
            ;;
        -h|--help)
            echo "Usage: $0 [OPTIONS]"
            echo ""
            echo "Options:"
            echo "  --reset-db           Reset database before migration"
            echo "  --skip-admin         Skip admin account creation"
            echo "  --admin-user=USER    Admin username (default: admin)"
            echo "  --admin-pass=PASS    Admin password (default: admin123)"
            echo "  --verbose            Enable verbose logging"
            echo "  --quick              Skip confirmation prompts"
            echo "  -h, --help           Show this help message"
            echo ""
            echo "Examples:"
            echo "  $0                          # Basic migration"
            echo "  $0 --reset-db --verbose     # Reset and migrate with verbose output"
            echo "  $0 --skip-admin --quick     # Migrate without admin, no prompts"
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            echo "Use --help for usage information"
            exit 1
            ;;
    esac
done

# Logging functions
log() {
    echo -e "${WHITE}$1${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

log_step() {
    echo -e "${CYAN}[$1/$2] $3${NC}"
    echo "============================================================"
}

# Check prerequisites
check_prerequisites() {
    log_step "1" "6" "Checking Prerequisites"
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        log_error "Node.js is not installed!"
        echo "Please install Node.js v18+ from: https://nodejs.org/"
        exit 1
    fi
    
    NODE_VERSION=$(node --version)
    log_success "Node.js found ($NODE_VERSION)"
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        log_error "npm is not installed!"
        exit 1
    fi
    
    NPM_VERSION=$(npm --version)
    log_success "npm found ($NPM_VERSION)"
    
    # Check if in correct directory
    if [ ! -f "package.json" ]; then
        log_error "package.json not found!"
        echo "Please run this script from the multi-lang-dictionary directory"
        exit 1
    fi
    
    log_success "Project directory verified"
}

# Install dependencies
install_dependencies() {
    log_step "2" "6" "Installing Dependencies"
    
    log_info "Installing npm packages..."
    if npm install; then
        log_success "Dependencies installed"
    else
        log_error "Failed to install dependencies"
        exit 1
    fi
}

# Setup environment
setup_environment() {
    log_step "3" "6" "Setting Up Environment"
    
    if [ -f ".env" ]; then
        log_success ".env file already exists"
    else
        log_info "Creating .env file..."
        cat > .env << EOF
# Multi-Language Dictionary Environment Configuration
# Database connection URL (SQLite)
DATABASE_URL="file:./prisma/db/dev.db"

# Node environment (development/production)
NODE_ENV=development
EOF
        log_success "Environment configured"
    fi
}

# Run migration
run_migration() {
    log_step "4" "6" "Running Complete Migration"
    
    # Build migration command
    MIGRATION_CMD="node scripts/migrate-complete.js"
    
    if [ "$RESET_DB" = true ]; then
        MIGRATION_CMD="$MIGRATION_CMD --reset-db"
    fi
    
    if [ "$SKIP_ADMIN" = true ]; then
        MIGRATION_CMD="$MIGRATION_CMD --skip-admin"
    fi
    
    if [ "$ADMIN_USER" != "admin" ]; then
        MIGRATION_CMD="$MIGRATION_CMD --admin-user=$ADMIN_USER"
    fi
    
    if [ "$ADMIN_PASS" != "admin123" ]; then
        MIGRATION_CMD="$MIGRATION_CMD --admin-pass=$ADMIN_PASS"
    fi
    
    if [ "$VERBOSE" = true ]; then
        MIGRATION_CMD="$MIGRATION_CMD --verbose"
    fi
    
    log_info "Running: $MIGRATION_CMD"
    echo ""
    
    if eval $MIGRATION_CMD; then
        log_success "Migration completed"
    else
        log_error "Migration failed"
        exit 1
    fi
}

# Verify installation
verify_installation() {
    log_step "5" "6" "Verifying Installation"
    
    log_info "Testing database connection..."
    if node -e "
        const { PrismaClient } = require('@prisma/client');
        const prisma = new PrismaClient();
        prisma.word.count().then(count => {
            console.log('Words:', count);
            prisma.user.count().then(userCount => {
                console.log('Users:', userCount);
                prisma.\$disconnect();
            });
        }).catch(err => {
            console.error('Database test failed:', err.message);
            process.exit(1);
        });
    " 2>/dev/null; then
        log_success "Database verified"
    else
        log_error "Database verification failed"
        exit 1
    fi
    
    log_info "Testing FTS5 search..."
    if node -e "
        const { PrismaClient } = require('@prisma/client');
        const prisma = new PrismaClient();
        prisma.\$queryRaw\`SELECT COUNT(*) as count FROM word_search\`.then(result => {
            console.log('FTS5 entries:', result[0].count);
            prisma.\$disconnect();
        }).catch(err => {
            console.error('FTS5 test failed:', err.message);
            process.exit(1);
        });
    " 2>/dev/null; then
        log_success "Search index verified"
    else
        log_error "Search index verification failed"
        exit 1
    fi
}

# Show summary
show_summary() {
    log_step "6" "6" "Migration Complete!"
    
    echo ""
    log_success "The application is fully migrated and ready."
    echo ""
    
    log_info "Migration Summary:"
    echo "  • Database schema migrated"
    echo "  • FTS5 search configured"
    echo "  • Language data imported"
    echo "  • Search index built"
    echo "  • User authentication system ready"
    
    if [ "$SKIP_ADMIN" = false ]; then
        echo "  • Admin account created"
    fi
    
    echo ""
    log_info "Next Steps:"
    echo "  1. Start the development server: npm run dev"
    echo "  2. Open browser to: http://localhost:3000"
    echo "  3. Access admin dashboard: http://localhost:3000/admin/login"
    echo ""
    
    if [ "$SKIP_ADMIN" = false ]; then
        log_warning "Admin Credentials:"
        echo "  Username: $ADMIN_USER"
        echo "  Password: $ADMIN_PASS"
        echo "  ⚠️  IMPORTANT: Change password after first login!"
        echo ""
    fi
    
    log_info "Available Commands:"
    echo "  npm run dev          - Start development server"
    echo "  npm run build        - Build for production"
    echo "  npm run start        - Start production server"
    echo "  npm run create-admin - Create additional admin accounts"
    echo ""
}

# Main function
main() {
    # Show header
    echo ""
    log "🚀 Multi-Language Dictionary - Cross-Platform Migration"
    log "====================================================="
    echo ""
    
    # Show settings
    log_info "Migration Settings:"
    echo "  Reset Database: $RESET_DB"
    echo "  Skip Admin: $SKIP_ADMIN"
    echo "  Admin Username: $ADMIN_USER"
    echo "  Admin Password: $ADMIN_PASS"
    echo "  Verbose Logging: $VERBOSE"
    echo ""
    
    # Confirm start
    if [ "$QUICK_MODE" = false ]; then
        log_warning "Press Enter to start migration, or Ctrl+C to cancel..."
        read -r
    fi
    
    # Run migration steps
    check_prerequisites
    install_dependencies
    setup_environment
    run_migration
    verify_installation
    show_summary
    
    log_success "Migration completed successfully!"
}

# Run main function
main "$@"
