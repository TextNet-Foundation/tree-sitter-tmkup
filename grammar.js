// Tree-sitter grammar for TMkUp v2.1
module.exports = grammar({
  name: 'tmkup',
  extras: $ => [/\s/],
  rules: {
    document: $ => repeat($._block),

    _block: $ => choice(
      $.metadata_block,
      $.heading,
      $.horizontal_rule,
      $.code_block,
      $.info_block,
      $.border_block,
      $.spoiler,
      $.form_block,
      $.table_wrapper,
      $.table,
      $.quote,
      $.list,
      $.footnote_def,
      $.comment,
      $.paragraph,
    ),

    metadata_block: $ => seq(
      '---tmk-meta',
      repeat($.metadata_line),
      '---tmk-meta',
      '\n',
    ),

    metadata_line: $ => seq(
      optional(/\s+/),
      field: $.metadata_key,
      ':',
      optional(/\s+/),
      value: $.metadata_value,
      '\n',
    ),

    metadata_key: $ => token(/[\w-]+/),
    metadata_value: $ => token(choice(/"[^"\n]*"/, /[^\n]+/)),

    heading: $ => seq(
      marker: $.heading_marker,
      ' ',
      text: $.heading_text,
      optional(seq(' ', repeat('#'))),
      '\n',
    ),

    heading_marker: $ => token(/#{1,6}/),
    heading_text: $ => token(/[^\n#]+/),

    horizontal_rule: $ => seq(choice('---', '***'), '\n'),

    code_block: $ => seq(
      fence_open: $.code_fence,
      '\n',
      repeat($.code_line),
      fence_close: '```',
      '\n',
    ),

    code_fence: $ => token(seq('```', /[a-zA-Z0-9_+-]*/)),
    code_line: $ => token(/[^\n]*\n/),

    info_block: $ => seq(
      open: $.block_open_marker,
      optional($.attrs),
      '\n',
      repeat($.paragraph),
      close: $.block_close_marker,
      '\n',
    ),

    border_block: $ => seq(
      open: $.block_open_marker,
      optional($.attrs),
      '\n',
      repeat($.paragraph),
      close: $.block_close_marker,
      '\n',
    ),

    spoiler: $ => seq(
      open: $.block_open_marker,
      optional($.attrs),
      '\n',
      repeat($.paragraph),
      close: $.block_close_marker,
      '\n',
    ),

    form_block: $ => seq(
      open: $.block_open_marker,
      optional($.attrs),
      '\n',
      repeat($.paragraph),
      close: $.block_close_marker,
      '\n',
    ),

    table_wrapper: $ => seq(
      open: $.table_open,
      optional($.attrs),
      '\n',
      $.table,
      close: $.block_close_marker,
      '\n',
    ),

    block_open_marker: $ => token(choice('!!!', '%%', '???', '@@')),
    table_open: $ => token('@@table'),
    block_close_marker: $ => token(choice('!!!', '%%', '???', '@@')),

    attrs: $ => seq('{', repeat($.attr), '}'),
    attr: $ => seq($.attr_key, '=', $.attr_value, optional(' ')),
    attr_key: $ => token(/[\w-]+/),
    attr_value: $ => token(choice(/"[^"\n]*"/, /[\w.-]+/)),

    table: $ => repeat1($.table_row),
    table_row: $ => seq('|', repeat(seq($.table_cell, '|')), '\n'),
    table_cell: $ => token(/[^|\n]*/),

    quote: $ => seq('>', optional($.attrs), optional(' '), $.quote_text, '\n'),
    quote_text: $ => token(/[^\n]+/),

    list: $ => repeat1($.list_item),
    list_item: $ => seq(
      optional(/[ \t]+/),
      marker: $.list_marker,
      ' ',
      text: $.list_text,
      '\n',
    ),

    list_marker: $ => token(choice('-', '[ ]', '[x]', '[~]', /\d+\./)),
    list_text: $ => token(/[^\n]+/),

    footnote_def: $ => seq('[^', $.footnote_id, ']:', $.footnote_text, '\n'),
    footnote_id: $ => token(/[^\]\n]+/),
    footnote_text: $ => token(/[^\n]+/),

    comment: $ => choice(
      $.line_comment,
      $.block_comment,
    ),

    line_comment: $ => seq('//', token(/[^\n]*/), '\n'),
    block_comment: $ => seq('/*', token(/[^*]*(\*+[^/*][^*]*)*/), '*/', '\n'),

    paragraph: $ => seq(repeat1($._inline), '\n'),

    _inline: $ => choice(
      $.inline_code,
      $.link,
      $.image,
      $.footnote_ref,
      $.variable,
      $.color_tag,
      $.style,
      $.text,
    ),

    inline_code: $ => seq('`', $.code_text, '`'),
    code_text: $ => token(/[^`\n]+/),

    link: $ => seq('[', $.link_text, ']', '(', $.link_url, ')'),
    link_text: $ => token(/[^\]\n]+/),
    link_url: $ => token(/[^\)\n]+/),

    image: $ => seq('![', $.image_alt, ']', '(', $.image_src, optional(seq(' ', $.attrs)), ')'),
    image_alt: $ => token(/[^\]\n]*/),
    image_src: $ => token(/[^\s)\n]+/),

    footnote_ref: $ => seq('[^', $.footnote_id, ']'),

    variable: $ => seq('{{', optional(/\s+/), $.var_name, optional(/\s+/), '}}'),
    var_name: $ => token(/[\w-]+/),

    color_tag: $ => seq('{', $.color_name, '}'),
    color_close: $ => seq('{/', optional($.color_name), '}'),
    color_name: $ => token(/(bg-)?b?(red|green|blue|yellow|magenta|cyan|white|black)/),

    style: $ => choice(
      $.bold_italic,
      $.bold,
      $.italic,
      $.strikethrough,
      $.highlight,
      $.superscript,
      $.subscript,
    ),

    bold_italic: $ => seq('***', $.style_text, '***'),
    bold: $ => seq('**', $.style_text, '**'),
    italic: $ => seq('*', $.style_text, '*'),
    strikethrough: $ => seq('~~', $.style_text, '~~'),
    highlight: $ => seq('==', $.style_text, '=='),
    superscript: $ => seq('^', $.style_text, '^'),
    subscript: $ => seq('~', $.style_text, '~'),

    style_text: $ => token(/[^*~=^\n]+/),

    text: $ => token(/[^\n`*~^=\[\]{}!%#>-]+/),
  },
});
