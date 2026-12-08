/**
 * Webpack configuration for the scaffold itself.
 *
 * Extends the @wordpress/scripts default so plugin-template/ SCSS is rendered
 * with mustache before Sass parses it (the template's selectors contain tags).
 *
 * @package
 */

const path = require( 'path' );
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

const mustacheRule = {
	test: /\.(scss|css)$/,
	include: path.resolve( __dirname, 'plugin-template' ),
	enforce: 'pre',
	use: [ path.resolve( __dirname, 'scripts/webpack/mustache-loader.js' ) ],
};

/**
 * Add the mustache pre-loader to one webpack config.
 * @param {Object} config Webpack configuration.
 * @return {Object} Updated configuration.
 */
function withMustache( config ) {
	return {
		...config,
		module: {
			...config.module,
			rules: [ mustacheRule, ...( config.module?.rules || [] ) ],
		},
	};
}

module.exports = Array.isArray( defaultConfig )
	? defaultConfig.map( withMustache )
	: withMustache( defaultConfig );
