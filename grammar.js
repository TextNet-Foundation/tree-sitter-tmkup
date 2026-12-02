// Tree-sitter grammar for TMkUp v2.1 — flat, conflict-free
module.exports = grammar({
  name: 'tmkup',
  extras: $ => [/[ \t]/],
  rules: {
    document: $ => repeat($._line),

    _line: $ => choice(
      $.metadata_block,
      $.heading,
      $.horizontal_rule,
      $.code_block,
      $.block_marker,
      $.block_close,
      $.table_row,
      $.list_item,
      $.quote,
      $.comment,
      $.footnote_def,
      $.text_line,
      $.empty_line,
    ),

    empty_line: $ => '\n',

    metadata_block: $ => seq(
      $.metadata_marker,
      repeat($.metadata_line),
      $.metadata_marker,
    ),

    metadata_marker: $ => /---tmk-meta\n/,

    metadata_line: $ => seq(
      $.metadata_key,
      ':',
      /[ \t]*/,
      optional($.metadata_value),
      '\n',
    ),

    metadata_key: $ => token(/[\w-]+/),
    metadata_value: $ => token(/[^\n]+/),

    heading: $ => seq($.heading_marker, /[^\n]+/, '\n'),
    heading_marker: $ => token(/#{1,6}/),

    horizontal_rule: $ => seq(choice('---', '***'), '\n'),

    code_block: $ => seq(
      $.code_fence_open,
      '\n',
      repeat($.code_line),
      optional($.code_fence_close),
    ),
    code_fence_open: $ => token(seq('```', optional(/[a-zA-Z0-9_+-]+/))),
    code_fence_close: $ => seq('```', '\n'),
    code_line: $ => seq(/[^`\n][^\n]*/, '\n'),

    block_marker: $ => seq($.block_open, optional($.attrs), /[^\n]*\n/),
    block_open: $ => token(choice('!!!', '%%', '???', '@@table', '@@')),
    block_close: $ => seq(token(choice('!!!', '%%', '???', '@@')), /[^\n]*\n/),

    attrs: $ => seq('{', repeat($.attr), '}'),
    attr: $ => seq($.attr_key, '=', $.attr_value),
    attr_key: $ => token(/[\w-]+/),
    attr_value: $ => token(choice(/"[^"\n]*"/, /[\w.,-]+/)),

    table_row: $ => seq('|', /[^\n]*\n/),

    list_item: $ => seq($.list_marker, /[^\n]*\n/),
    list_marker: $ => token(choice('-', '[ ]', '[x]', '[~]', /\d+\./)),

    quote: $ => seq('>', optional($.attrs), /[^\n]*\n/),

    footnote_def: $ => seq('[^', /[^\]\n]+/, ']:', /[^\n]*\n/),

    comment: $ => choice(
      seq('//', /[^\n]*\n/),
      seq('/*', /[^*]*(\*+[^/*][^*]*)*/, '*/', '\n'),
    ),

    text_line: $ => seq(repeat1($._inline), '\n'),

    _inline: $ => choice(
      $.inline_code,
      $.link,
      $.image,
      $.footnote_ref,
      $.variable,
      $.color_tag,
      $.color_close,
      $.style,
      $.tag,
      $.text,
    ),

    inline_code: $ => seq('`', /[^`\n]+/, '`'),

    link: $ => seq('[', $.link_text, '](', $.link_url, ')'),
    link_text: $ => token(/[^\]\n]+/),
    link_url: $ => token(/[^\)\n]+/),

    image: $ => seq('![', /[^\]\n]*/, '](', /[^\s)\n]+/, optional(seq(' ', $.attrs)), ')'),

    footnote_ref: $ => seq('[^', /[^\]\n]+/, ']'),

    variable: $ => seq('{{', /[ \t]*/, $.var_name, /[ \t]*/, '}}'),
    var_name: $ => token(/[\w-]+/),

    color_tag: $ => seq('{', $.color_name, '}'),
    color_close: $ => seq('{/', optional($.color_name), '}'),
    color_name: $ => token(/(bg-)?b?(red|green|blue|yellow|magenta|cyan|white|black)/),

    style: $ => choice(
      seq('***', /[^*\n]+/, '***'),
      seq('**', /[^*\n]+/, '**'),
      seq('*', /[^*\n]+/, '*'),
      seq('~~', /[^~\n]+/, '~~'),
      seq('==', /[^=\n]+/, '=='),
      seq('^', /[^\^\n]+/, '^'),
      seq('~', /[^~\n]+/, '~'),
    ),

    tag: $ => seq('<', /[^>\n]*/, '>'),

    text: $ => token(/[^\n `*~^=\[\]{}!%#>]+/),
  },
});
