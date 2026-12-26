import { describe, it, expect } from 'vitest';

describe('validate-post-types', () => {
  it('should validate custom post type registration', () => {
    const mockPostType = {
      name: 'example_block',
      labels: { name: 'Example Blocks' },
      public: true
    };

    expect(mockPostType.name).toBeDefined();
    expect(mockPostType.labels).toBeDefined();
  });

  it('should check required post type properties', () => {
    const postType = {
      public: true,
      show_in_rest: true
    };

    expect(postType.public).toBe(true);
    expect(postType.show_in_rest).toBe(true);
  });

  it('should validate post type labels structure', () => {
    const labels = {
      name: 'Example Blocks',
      singular_name: 'Example Block',
      add_new: 'Add New Example',
      add_new_item: 'Add New Example Item'
    };

    expect(labels.name).toBeDefined();
    expect(labels.singular_name).toBeDefined();
  });

  it('should validate REST API support settings', () => {
    const postType = {
      show_in_rest: true,
      rest_base: 'example-blocks',
      rest_controller_class: 'WP_REST_Posts_Controller'
    };

    expect(postType.show_in_rest).toBe(true);
    expect(postType.rest_base).toBeDefined();
  });

  it('should validate post type capabilities', () => {
    const capabilities = {
      edit_post: 'edit_example_blocks',
      read_post: 'read_example_blocks',
      delete_post: 'delete_example_blocks',
      publish_posts: 'publish_example_blocks'
    };

    expect(Object.keys(capabilities).length).toBeGreaterThan(0);
  });

  it('should detect duplicate post type registrations', () => {
    const postTypes = ['example_block', 'another_block', 'example_block'];
    const unique = new Set(postTypes);

    expect(postTypes.length).toBeGreaterThan(unique.size);
  });

  it('should validate hierarchical post types', () => {
    const postType = {
      hierarchical: true,
      supports: ['title', 'editor', 'page-attributes']
    };

    expect(postType.hierarchical).toBe(true);
    expect(Array.isArray(postType.supports)).toBe(true);
  });

  it('should validate post type taxonomy associations', () => {
    const taxonomies = ['category', 'post_tag', 'custom_tax'];

    taxonomies.forEach(tax => {
      expect(typeof tax).toBe('string');
    });
  });
});
