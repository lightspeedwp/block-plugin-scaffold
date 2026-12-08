/**
 * Tests for the contents of a generated plugin with post types: rendered
 * templates must not leak placeholders, and scaffold-only files must not be
 * copied into the output.
 *
 * @package
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

// generate-plugin.js resolves its output base dir once, at require time,
// relative to process.cwd(). Require it from a fresh temporary directory so
// generated output never lands in the repo's own generated-plugins/.
const TEMP_CWD = fs.mkdtempSync(path.join(os.tmpdir(), 'generate-plugin-output-'));
const ORIGINAL_CWD = process.cwd();
process.chdir(TEMP_CWD);
const { generatePlugin } = require('../generate-plugin');
process.chdir(ORIGINAL_CWD);

const CONFIG = {
	slug: 'output-check-plugin',
	name: 'Output Check Plugin',
	author: 'LightSpeed',
	content_model: 'custom',
	post_types: [
		{ slug: 'project', singular: 'Project', plural: 'Projects' },
		{ slug: 'testimonial', singular: 'Testimonial', plural: 'Testimonials' },
	],
};

let outputDir;

beforeAll(() => {
	outputDir = generatePlugin(CONFIG, false);
});

afterAll(() => {
	fs.rmSync(TEMP_CWD, { recursive: true, force: true });
});

/**
 * Return every {{placeholder}} left in a generated file.
 *
 * @param {string} relativePath Path inside the generated plugin.
 * @return {string[]} Unrendered placeholders.
 */
function leftoverPlaceholders(relativePath) {
	const content = fs.readFileSync(path.join(outputDir, relativePath), 'utf8');
	return content.match(/\{\{[A-Za-z][\w\s|-]*\}\}/g) || [];
}

describe('generatePlugin: output with post types', () => {
	it('renders readme.txt with no placeholders and a complete header', () => {
		expect(leftoverPlaceholders('readme.txt')).toEqual([]);

		const readme = fs.readFileSync(path.join(outputDir, 'readme.txt'), 'utf8');
		expect(readme.match(/^=== .+ ===$/gm)).toEqual([
			'=== Output Check Plugin ===',
		]);
		[
			'Contributors',
			'Tags',
			'Requires at least',
			'Tested up to',
			'Stable tag',
			'Requires PHP',
			'License',
			'License URI',
		].forEach((header) => {
			expect(readme).toMatch(new RegExp(`^${header}: \\S`, 'm'));
		});
	});

	it('renders every per-post-type collection block file without placeholders', () => {
		CONFIG.post_types.forEach(({ slug, singular }) => {
			const blockDir = path.join('src', 'blocks', `${slug}-collection`);
			fs.readdirSync(path.join(outputDir, blockDir)).forEach((file) => {
				expect(leftoverPlaceholders(path.join(blockDir, file))).toEqual([]);
			});

			const readme = fs.readFileSync(
				path.join(outputDir, blockDir, 'README.md'),
				'utf8'
			);
			expect(readme).toContain(`# ${singular} Collection Block`);
		});
	});

	it('names the plugin, not the scaffold example, in pattern headers', () => {
		const patternsDir = path.join(outputDir, 'patterns');
		fs.readdirSync(patternsDir)
			.filter((file) => file.endsWith('.php'))
			.forEach((file) => {
				const pattern = fs.readFileSync(path.join(patternsDir, file), 'utf8');
				expect(pattern).not.toContain('ExamplePlugin');
				expect(pattern).toMatch(/^ \* Output Check Plugin .+ Pattern$/m);
			});
	});

	it('renders the collection blocks from render.php, as block.json requires', () => {
		CONFIG.post_types.forEach(({ slug }) => {
			const blockDir = path.join(outputDir, 'src', 'blocks', `${slug}-collection`);
			const blockJson = JSON.parse(
				fs.readFileSync(path.join(blockDir, 'block.json'), 'utf8')
			);
			expect(blockJson.render).toBe('file:./render.php');
			expect(fs.readFileSync(path.join(blockDir, 'render.php'), 'utf8')).toContain(
				`echo output_check_plugin_render_${slug}_collection(`
			);
		});
	});

	it('ships icons outside src/blocks where the icon helper loads them', () => {
		const blocksDir = path.join(outputDir, 'src', 'blocks');
		fs.readdirSync(blocksDir).forEach((blockDir) => {
			expect(fs.existsSync(path.join(blocksDir, blockDir, 'block.json'))).toBe(
				true
			);
		});

		['outline', 'solid'].forEach((iconType) => {
			const svgs = fs
				.readdirSync(path.join(outputDir, 'icons', iconType))
				.filter((file) => file.endsWith('.svg'));
			expect(svgs.length).toBeGreaterThan(0);
		});

		const helpers = fs.readFileSync(
			path.join(outputDir, 'inc', 'helper-functions.php'),
			'utf8'
		);
		expect(helpers).toContain("__DIR__ . '/../icons/'");
	});

	it('generates uninstall.php as the only uninstall script', () => {
		const uninstallScripts = fs
			.readdirSync(outputDir)
			.filter((file) => file.startsWith('uninstall'));
		expect(uninstallScripts).toEqual(['uninstall.php']);
	});

	it('generates an uninstall.php that keeps content and is scoped to the plugin', () => {
		expect(leftoverPlaceholders('uninstall.php')).toEqual([]);

		const uninstall = fs.readFileSync(
			path.join(outputDir, 'uninstall.php'),
			'utf8'
		);
		// Posts, terms and their meta belong to the site, not the plugin.
		[
			'get_posts',
			'wp_delete_post',
			'get_terms',
			'wp_delete_term',
			'$wpdb->postmeta',
			'$wpdb->termmeta',
			'$wpdb->usermeta',
		].forEach((call) => {
			expect(uninstall).not.toContain(call);
		});
		expect(uninstall).toContain("$option_prefix = 'output_check_plugin_';");
	});

	it('fills plugin_slug placeholders from slug', () => {
		// SUPPORT.md is inherited from lightspeedwp/.github (spec 003, FR-028).
		const usage = fs.readFileSync(path.join(outputDir, 'USAGE.md'), 'utf8');
		expect(usage).toContain(CONFIG.slug);
		expect(usage).toContain(`/${CONFIG.slug}/releases`);

		// phpunit.xml carries no plugin name, but it must still be rendered.
		const phpunit = fs.readFileSync(
			path.join(outputDir, 'phpunit.xml'),
			'utf8'
		);
		expect(phpunit).not.toMatch(/\{\{[^}]+\}\}/);
		expect(phpunit).toContain('bootstrap="phpunit/bootstrap.php"');
	});

	it('generates a composer.json that can run the bundled PHP tooling', () => {
		const composer = JSON.parse(
			fs.readFileSync(path.join(outputDir, 'composer.json'), 'utf8')
		);
		expect(Object.keys(composer['require-dev'])).toEqual(
			expect.arrayContaining([
				'szepeviktor/phpstan-wordpress',
				'phpstan/phpstan',
				'wp-coding-standards/wpcs',
				'dealerdirect/phpcodesniffer-composer-installer',
			])
		);
		expect(composer.scripts).toEqual(
			expect.objectContaining({
				lint: 'phpcs',
				'lint:fix': 'phpcbf',
				phpstan: 'phpstan analyse --memory-limit=1G',
			})
		);
		expect(
			composer.config['allow-plugins'][
				'dealerdirect/phpcodesniffer-composer-installer'
			]
		).toBe(true);

		// phpstan.neon loads the extension this package provides.
		expect(
			fs.readFileSync(path.join(outputDir, 'phpstan.neon'), 'utf8')
		).toContain('vendor/szepeviktor/phpstan-wordpress/extension.neon');
	});

	it('generates a fresh CHANGELOG.md instead of copying the scaffold history', () => {
		const changelog = fs.readFileSync(
			path.join(outputDir, 'CHANGELOG.md'),
			'utf8'
		);
		expect(changelog).toContain(
			`All notable changes to ${CONFIG.name} will be documented`
		);
		expect(changelog).toContain('## [1.0.0]');
		expect(changelog).not.toContain('Multi-Block Plugin Scaffold');
		expect(leftoverPlaceholders('CHANGELOG.md')).toEqual([]);
	});

	it('generates a package.json that can build the webpack config', () => {
		const pkg = JSON.parse(
			fs.readFileSync(path.join(outputDir, 'package.json'), 'utf8')
		);
		expect(Object.keys(pkg.devDependencies)).toEqual(
			expect.arrayContaining([
				'@wordpress/scripts',
				// Required directly by webpack.config.js.
				'glob',
			])
		);
		// The plugin's own lock file, not the scaffold's.
		const lock = JSON.parse(
			fs.readFileSync(path.join(outputDir, 'package-lock.json'), 'utf8')
		);
		expect(lock.packages[''].devDependencies).toEqual(pkg.devDependencies);
	});

	it('does not copy scaffold development artefacts', () => {
		[
			'dryrun-debug.log',
			'test-results',
			'multi-block-plugin-scaffold.code-workspace',
			'IMPLEMENTATION-SUMMARY.md',
			'SCF-JSON-REGISTRATION-CHANGES.md',
			// The plugin has its own Spec Kit, not the scaffold's Copilot one.
			'.specify/integrations/copilot.manifest.json',
			'.todo',
		].forEach((artefact) => {
			expect(fs.existsSync(path.join(outputDir, artefact))).toBe(false);
		});
	});
});
