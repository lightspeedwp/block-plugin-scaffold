/**
 * Webpack loader: render plugin-template mustache tags with the example config.
 *
 * plugin-template/ is a template, so its SCSS contains tags such as
 * `{{kebabCase.cpt_slug}}` inside selectors. Sass cannot parse those tags, so
 * they are rendered before sass-loader runs. Generated plugins already have
 * their values substituted by scripts/generate-plugin.js.
 *
 * @package
 */

const { applyDefaults, replaceMustacheVars } = require( '../generate-plugin' );
const exampleConfig = require( '../fixtures/plugin-config.example.json' );

const renderedConfig = applyDefaults( exampleConfig );

/**
 * Render mustache tags in a template source file.
 * @param {string} source File contents.
 * @return {string} Rendered contents.
 */
module.exports = function mustacheLoader( source ) {
	const resourcePath = this.resourcePath || '';

	if (
		! resourcePath.includes(
			`${ require( 'path' ).sep }plugin-template${ require( 'path' ).sep }`
		)
	) {
		return source;
	}

	return replaceMustacheVars( source, renderedConfig );
};
