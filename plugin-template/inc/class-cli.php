<?php
/**
 * WP-CLI Commands for {{name}}
 *
 * Registers custom WP-CLI commands for the {{slug}} plugin.
 * Only loaded when WP-CLI is active (defined( 'WP_CLI' ) && WP_CLI).
 *
 * @package {{namespace}}
 * @subpackage CLI
 * @since 1.0.0
 */

namespace {{upper.namespace}}\CLI;

// Guard: only load if WP-CLI is active.
if ( ! ( defined( 'WP_CLI' ) && WP_CLI ) ) {
	return;
}

use WP_CLI;

/**
 * {{name}} command.
 *
 * Example usage:
 *
 *     wp {{slug}} status
 *
 * @since 1.0.0
 */
class Command {

	/**
	 * Display the status of the {{slug}} plugin.
	 *
	 * @param array $args  Positional arguments.
	 * @param array $assoc_args  Associative arguments.
	 *
	 * @example wp {{slug}} status
	 *
	 * @when after_wp_load
	 * @since 1.0.0
	 */
	public function status( $args, $assoc_args ) {
		$version = get_plugin_data( {{upper.namespace}}_PLUGIN_FILE )['Version'];

		WP_CLI::log( sprintf( '{{name}} (v%s) is active', $version ) );

		if ( WP_CLI::get_config( 'format' ) === 'json' ) {
			WP_CLI::print_value( array( 'status' => 'active', 'version' => $version ), array( 'format' => 'json' ) );
		}
	}

	/**
	 * Reset plugin data (for development/testing).
	 *
	 * WARNING: This will delete all data associated with the {{slug}} plugin.
	 *
	 * @param array $args  Positional arguments.
	 * @param array $assoc_args  Associative arguments.
	 *
	 * @example wp {{slug}} reset
	 * @example wp {{slug}} reset --yes
	 *
	 * @when after_wp_load
	 * @since 1.0.0
	 */
	public function reset( $args, $assoc_args ) {
		if ( ! isset( $assoc_args['yes'] ) ) {
			WP_CLI::confirm( 'Are you sure you want to reset all {{name}} data?' );
		}

		// Add plugin-specific reset logic here.
		// Example: delete_option( '{{upper.namespace}}_setting_name' );

		WP_CLI::success( '{{name}} data reset complete.' );
	}
}

// Register the command.
WP_CLI::add_command( '{{slug}}', Command::class );
