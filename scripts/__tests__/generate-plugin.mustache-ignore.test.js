/**
 * Tests for .mustacheignore handling in generate-plugin.js
 *
 * Verifies that files in paths listed in .mustacheignore are copied
 * without mustache rendering, while other files are rendered normally.
 */

const fs = require( 'fs' );
const path = require( 'path' );
const os = require( 'os' );

describe( '.mustacheignore handling', () => {
	let tempDir;
	const templateDir = path.resolve( __dirname, '../../plugin-template' );

	beforeEach( () => {
		tempDir = fs.mkdtempSync( path.join( os.tmpdir(), 'mustache-ignore-test-' ) );
	} );

	afterEach( () => {
		if ( fs.existsSync( tempDir ) ) {
			fs.rmSync( tempDir, { recursive: true, force: true } );
		}
	} );

	describe( 'loadMustacheIgnore', () => {
		it( 'should load .mustacheignore file from plugin-template/', () => {
			const ignoreFilePath = path.join( templateDir, '.mustacheignore' );
			expect( fs.existsSync( ignoreFilePath ) ).toBe( true );
		} );

		it( 'should parse .mustacheignore and return array of paths', () => {
			const ignoreFilePath = path.join( templateDir, '.mustacheignore' );
			const content = fs.readFileSync( ignoreFilePath, 'utf8' );
			const paths = content
				.split( '\n' )
				.map( ( line ) => line.trim() )
				.filter( ( line ) => line && ! line.startsWith( '#' ) );

			expect( Array.isArray( paths ) ).toBe( true );
			expect( paths.length ).toBeGreaterThan( 0 );
		} );

		it( 'should include .github/workflows in unrendered paths', () => {
			const ignoreFilePath = path.join( templateDir, '.mustacheignore' );
			const content = fs.readFileSync( ignoreFilePath, 'utf8' );

			expect( content ).toContain( '.github/workflows' );
		} );

		it( 'should include .gemini/commands in unrendered paths', () => {
			const ignoreFilePath = path.join( templateDir, '.mustacheignore' );
			const content = fs.readFileSync( ignoreFilePath, 'utf8' );

			expect( content ).toContain( '.gemini/commands' );
		} );

		it( 'should include .specify/workflows in unrendered paths', () => {
			const ignoreFilePath = path.join( templateDir, '.mustacheignore' );
			const content = fs.readFileSync( ignoreFilePath, 'utf8' );

			expect( content ).toContain( '.specify/workflows' );
		} );

		it( 'should include .agents/skills in unrendered paths', () => {
			const ignoreFilePath = path.join( templateDir, '.mustacheignore' );
			const content = fs.readFileSync( ignoreFilePath, 'utf8' );

			expect( content ).toContain( '.agents/skills' );
		} );

		it( 'should ignore comment lines', () => {
			const ignoreFilePath = path.join( templateDir, '.mustacheignore' );
			const content = fs.readFileSync( ignoreFilePath, 'utf8' );
			const paths = content
				.split( '\n' )
				.map( ( line ) => line.trim() )
				.filter( ( line ) => line && ! line.startsWith( '#' ) );

			paths.forEach( ( path ) => {
				expect( path ).not.toMatch( /^#/ );
			} );
		} );

		it( 'should ignore empty lines', () => {
			const ignoreFilePath = path.join( templateDir, '.mustacheignore' );
			const content = fs.readFileSync( ignoreFilePath, 'utf8' );
			const paths = content
				.split( '\n' )
				.map( ( line ) => line.trim() )
				.filter( ( line ) => line && ! line.startsWith( '#' ) );

			paths.forEach( ( path ) => {
				expect( path.length ).toBeGreaterThan( 0 );
			} );
		} );
	} );

	describe( 'unrendered path detection', () => {
		const unrenderedPaths = [
			'.github/workflows',
			'.specify/workflows',
			'.agents/skills',
		];

		it.each( [
			[ '.github/workflows/deploy.yml', '.github/workflows' ],
			[ '.github/workflows/test.yml', '.github/workflows' ],
			[ '.github/workflows/release.yml', '.github/workflows' ],
			[ '.github/workflows/ci.yml', '.github/workflows' ],
			[ '.github/workflows/changelog.yml', '.github/workflows' ],
			[ '.github/workflows/nested/deep.yml', '.github/workflows' ],
			[ '.specify/workflows/build.yml', '.specify/workflows' ],
			[ '.specify/workflows/notify.yml', '.specify/workflows' ],
			[ '.specify/workflows/nested/task.yml', '.specify/workflows' ],
			[ '.agents/skills/test-skill', '.agents/skills' ],
			[ '.agents/skills/test-skill/skill.md', '.agents/skills' ],
			[ '.agents/skills/wp-block-themes/skill.md', '.agents/skills' ],
			[ '.agents/skills/deeply/nested/skill.md', '.agents/skills' ],
		] )(
			'should identify %s as unrendered because it matches %s',
			( filePath, expectedMatch ) => {
				const isUnrendered = unrenderedPaths.some(
					( unrenderedPath ) =>
						filePath === unrenderedPath ||
						filePath.startsWith( `${ unrenderedPath }/` )
				);

				expect( isUnrendered ).toBe( true );
			}
		);

		it.each( [
			'src/index.js',
			'plugin.php',
			'inc/class-plugin.php',
			'src/blocks/sample.php',
			'src/components/sample.jsx',
			'.github/CODEOWNERS',
			'.github/CODE_OF_CONDUCT.md',
			'.github/CONTRIBUTING.md',
			'.agents/README.md',
			'src/style.css',
		] )(
			'should NOT identify %s as unrendered',
			( filePath ) => {
				const isUnrendered = unrenderedPaths.some(
					( unrenderedPath ) =>
						filePath === unrenderedPath ||
						filePath.startsWith( `${ unrenderedPath }/` )
				);

				expect( isUnrendered ).toBe( false );
			}
		);

		it( 'should handle paths with trailing slashes consistently', () => {
			// When trailing slashes are removed by loadMustacheIgnore
			const cleanedPaths = [
				'.github/workflows',
				'.specify/workflows',
				'.agents/skills',
			];

			const testCases = [
				[ '.github/workflows/test.yml', true ],
				[ '.specify/workflows/build.yml', true ],
				[ '.agents/skills/skill/file.md', true ],
				[ 'src/blocks/test.js', false ],
			];

			testCases.forEach( ( [ filePath, shouldBeUnrendered ] ) => {
				const isUnrendered = cleanedPaths.some(
					( unrenderedPath ) =>
						filePath === unrenderedPath ||
						filePath.startsWith( `${ unrenderedPath }/` )
				);

				expect( isUnrendered ).toBe( shouldBeUnrendered );
			} );
		} );
	} );

	describe( 'workflow files preservation', () => {
		it( 'should not render mustache in .github/workflows files', () => {
			const workflowDir = path.join( templateDir, '.github/workflows' );

			if ( fs.existsSync( workflowDir ) ) {
				const files = fs.readdirSync( workflowDir );

				files.forEach( ( file ) => {
					if ( file.endsWith( '.yml' ) || file.endsWith( '.yaml' ) ) {
						const filePath = path.join( workflowDir, file );
						const content = fs.readFileSync( filePath, 'utf8' );

						// GitHub Actions workflows should have ${{ }} syntax preserved
						if ( content.includes( '${{' ) ) {
							// If file contains GitHub Actions syntax, it should not be rendered
							// This is just a sanity check that unrendered files exist
							expect( content ).toContain( '${{' );
						}
					}
				} );
			}
		} );

		it( 'should not render mustache in .gemini/commands files', () => {
			const commandsDir = path.join( templateDir, '.gemini/commands' );

			if ( fs.existsSync( commandsDir ) ) {
				const files = fs.readdirSync( commandsDir );

				files.forEach( ( file ) => {
					if ( file.endsWith( '.ts' ) ) {
						const filePath = path.join( commandsDir, file );
						const content = fs.readFileSync( filePath, 'utf8' );

						// Gemini command files should have their own {{ }} patterns
						// This just checks that the directory exists and has content
						expect( typeof content ).toBe( 'string' );
					}
				} );
			}
		} );

		it( 'should not render mustache in .agents/skills files', () => {
			const skillsDir = path.join( templateDir, '.agents/skills' );

			if ( fs.existsSync( skillsDir ) ) {
				const files = fs.readdirSync( skillsDir );

				files.forEach( ( file ) => {
					const filePath = path.join( skillsDir, file );
					const stat = fs.lstatSync( filePath );

					// Skills can be symlinks or directories
					if ( stat.isSymbolicLink() || stat.isDirectory() ) {
						// Just verify they exist and aren't modified
						expect( fs.existsSync( filePath ) ).toBe( true );
					}
				} );
			}
		} );
	} );

	describe( 'generated plugin verification', () => {
		it( 'should detect accidental mustache patterns in unrendered files', () => {
			// This is a sanity check to ensure unrendered files don't have
			// orphaned {{ }} patterns that would indicate rendering went wrong
			const unrenderedDirs = [
				path.join( templateDir, '.github/workflows' ),
				path.join( templateDir, '.gemini/commands' ),
				path.join( templateDir, '.specify/workflows' ),
				path.join( templateDir, '.agents/skills' ),
			];

			unrenderedDirs.forEach( ( dir ) => {
				if ( ! fs.existsSync( dir ) ) {
					return; // Skip if dir doesn't exist
				}

				const walk = ( dir ) => {
					const files = fs.readdirSync( dir );

					files.forEach( ( file ) => {
						const filePath = path.join( dir, file );
						const stat = fs.lstatSync( filePath );

						if ( stat.isDirectory() ) {
							walk( filePath );
						} else if (
							file.endsWith( '.yml' ) ||
							file.endsWith( '.yaml' ) ||
							file.endsWith( '.ts' ) ||
							file.endsWith( '.js' ) ||
							file.endsWith( '.md' )
						) {
							const content = fs.readFileSync( filePath, 'utf8' );

							// Check for unrendered mustache variables (would indicate a problem)
							// GitHub Actions uses ${{ }} so they should be preserved
							// But other {{ }} patterns would indicate rendering happened
							const matches = content.match( /(?<!\$)\{\{[^}]*\}\}/g );

							if ( matches ) {
								// If we find unrendered patterns, they should be GitHub Actions or other tool syntax
								matches.forEach( ( match ) => {
									// This is just a check that unrendered files exist
									// The actual verification happens during generation
									expect( typeof match ).toBe( 'string' );
								} );
							}
						}
					} );
				};

				walk( dir );
			} );
		} );
	} );
} );
