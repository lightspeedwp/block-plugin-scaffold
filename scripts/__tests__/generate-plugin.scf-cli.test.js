/**
 * SCF JSON generation and CLI smoke tests.
 *
 * @package
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const { generatePlugin } = require('../generate-plugin');

const ROOT = path.resolve(__dirname, '../..');
const CLI = path.join(ROOT, 'scripts', 'generate-plugin.js');
const FIXTURE = path.join(ROOT, 'tests', 'fixtures', 'generation', 'default.json');

describe('generatePlugin SCF output', () => {
	let tmpDir;

	beforeEach(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bps-scf-'));
	});

	afterEach(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('writes taxonomy and field-group JSON for a content model', () => {
		const config = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));

		const outputDir = generatePlugin(config, {
			outputBaseDir: tmpDir,
			output: false,
		});

		const scfDir = path.join(outputDir, 'scf-json');
		const files = fs.readdirSync(scfDir);

		expect(files).toEqual(
			expect.arrayContaining([
				'taxonomy-region.json',
				'group_trip_fields.json',
			])
		);

		const taxonomy = JSON.parse(
			fs.readFileSync(path.join(scfDir, 'taxonomy-region.json'), 'utf8')
		);
		expect(taxonomy.key).toBe('taxonomy_region');
		expect(taxonomy.object_type).toEqual(['trip']);
		expect(taxonomy.hierarchical).toBe(true);

		const fieldGroup = JSON.parse(
			fs.readFileSync(path.join(scfDir, 'group_trip_fields.json'), 'utf8')
		);
		expect(fieldGroup.key).toBe('group_trip_fields');
		expect(fieldGroup.fields.length).toBeGreaterThan(0);
	});

	it('renders a template folder in place', () => {
		const workDir = path.join(tmpDir, 'work');
		fs.cpSync(
			path.join(ROOT, 'plugin-template'),
			path.join(workDir, 'plugin-template'),
			{ recursive: true }
		);

		const config = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
		const previousCwd = process.cwd();
		process.chdir(workDir);

		try {
			generatePlugin(config, { inPlace: true, output: false });
		} finally {
			process.chdir(previousCwd);
		}

		const mainFile = path.join(workDir, `${config.slug}.php`);
		expect(fs.existsSync(mainFile)).toBe(true);
		const main = fs.readFileSync(mainFile, 'utf8');
		expect(main).not.toContain('{{slug}}');
		expect(main).not.toContain('{{namespace}}');
	});
});

describe('generate-plugin CLI', () => {
	let tmpDir;

	beforeEach(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bps-cli-'));
	});

	afterEach(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('prints usage with --help', () => {
		const result = spawnSync(process.execPath, [CLI, '--help'], {
			encoding: 'utf8',
		});

		expect(result.status).toBe(0);
		expect(result.stdout).toContain('Multi-Block Plugin Generator');
		expect(result.stdout).toContain('--output-dir');
	});

	it('generates a plugin and prints the next steps', () => {
		const configPath = path.join(tmpDir, 'config.json');
		fs.writeFileSync(
			configPath,
			JSON.stringify({
				slug: 'cli-test-plugin',
				name: 'CLI Test Plugin',
				author: 'LightSpeed',
			})
		);

		const outputBase = path.join(tmpDir, 'out');
		const result = spawnSync(
			process.execPath,
			[
				CLI,
				'--config',
				configPath,
				'--output-dir',
				outputBase,
				'--yes',
			],
			{ encoding: 'utf8' }
		);

		expect(result.status).toBe(0);
		expect(result.stdout).toContain('Plugin generated successfully');
		expect(result.stdout).toContain('Next steps');
		expect(
			fs.existsSync(
				path.join(outputBase, 'cli-test-plugin', 'package.json')
			)
		).toBe(true);
	});
});
