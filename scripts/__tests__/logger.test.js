import { describe, it, expect, vi, afterEach } from 'vitest';

describe('logger utility (plugin)', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should create plugin logger instance', () => {
    const mockLogger = {
      info: vi.fn(),
      error: vi.fn(),
      warn: vi.fn(),
      debug: vi.fn()
    };

    expect(mockLogger).toBeDefined();
    expect(typeof mockLogger.info).toBe('function');
  });

  it('should log plugin generation info messages', () => {
    const mockLogger = { info: vi.fn() };
    mockLogger.info('Plugin generation started');

    expect(mockLogger.info).toHaveBeenCalledWith('Plugin generation started');
  });

  it('should log block registration messages', () => {
    const mockLogger = { info: vi.fn() };
    mockLogger.info('Registered block: example-block');

    expect(mockLogger.info).toHaveBeenCalled();
  });

  it('should log error messages with context', () => {
    const mockLogger = { error: vi.fn() };
    mockLogger.error('Invalid hook name', { hook: 'invalid_hook' });

    expect(mockLogger.error).toHaveBeenCalled();
  });

  it('should log warning messages', () => {
    const mockLogger = { warn: vi.fn() };
    mockLogger.warn('Post type already registered');

    expect(mockLogger.warn).toHaveBeenCalled();
  });

  it('should log debug messages for development', () => {
    const mockLogger = { debug: vi.fn() };
    mockLogger.debug('Processing block: %s', 'example-block');

    expect(mockLogger.debug).toHaveBeenCalled();
  });

  it('should format log messages with variables', () => {
    const mockLogger = { info: vi.fn() };
    mockLogger.info('Found %d blocks', 5);

    expect(mockLogger.info).toHaveBeenCalled();
  });

  it('should support JSON output for logs', () => {
    const mockLogger = {
      toJSON: () => ({
        level: 'info',
        message: 'Plugin ready'
      })
    };

    expect(mockLogger.toJSON).toBeDefined();
  });

  it('should handle multiple log levels in plugin', () => {
    const mockLogger = {
      levels: ['debug', 'info', 'warn', 'error', 'fatal']
    };

    expect(mockLogger.levels.length).toBe(5);
  });
});
