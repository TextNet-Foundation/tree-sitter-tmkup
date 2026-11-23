// Tree-sitter grammar for TMkUp v2.1 (simplified for reliability)
module.exports = grammar({
  name: 'tmkup',
  extras: $ => [/\s/],
  rules: {
    document: $ => repeat($._line),

    _line: $ => choice(
      $.metadata_marker,
      $.heading,
      $.code_fence,
      $.block_marker,
      $.quote,
      $.list_item,
      $.table_row,
      $.comment,
      $.text_line,
    ),

    metadata_marker: $ => seq('---tmk-meta', /[^\n]*/, /\n/),

    heading: $ => seq(/#{1,6}/, ' ', /[^\n#]+/, optional(seq(' ', /#{1,6}/)), /\n/),

    code_fence: $ => seq(/```[a-zA-Z0-9_+-]*/, /[^\n]*/, /\n/),

    block_marker: $ => seq(
      choice('!!!', '%%', '???', '@@table', '@@'),
      optional(seq('{', /[^{}\n]*/, '}')),
      /[^\n]*/, /\n/,
    ),

    quote: $ => seq('>', /[^\n]*/, /\n/),

    list_item: $ => seq(
      /[ \t]*/,
      choice('-', /\d+\./, '[ ]', '[x]', '[~]'),
      ' ',
      /[^\n]*/, /\n/,
    ),

    table_row: $ => seq(/[ \t]*\|/, /[^\n]*/, /\n/),

    comment: $ => choice(
      seq('//', /[^\n]*/, optional(/\n/)),
      seq('/*', /[^*]*(\*+[^/*][^*]*)*/, '*/', optional(/\n/)),
    ),

    text_line: $ => seq(repeat1($._inline), /\n/),

    _inline: $ => choice(
      /`[^`\n]+`/,
      seq('[', /[^\]\n]+/, '](', /[^\)\n]+/, ')'),
      seq('!\[', /[^\]\n]*/, '\](', /[^\)\n]+/, optional(seq(' ', /[^{}\n]*/)), ')'),
      seq('[^', /[^\]\n]+/, ']'),
      seq('{{', optional(/\s*/), /[\w-]+/, optional(/\s*/), '}}'),
      seq('{', /(bg-)?b?(red|green|blue|yellow|magenta|cyan|white|black)/, '}'),
      seq('{/', optional(/(bg-)?b?(red|green|blue|yellow|magenta|cyan|white|black)/), '}'),
      /\*\*\*[^*\n]+\*\*\*/,
      /\*\*[^*\n]+\*\*/,
      /\*[^*\n]+\*/,
      /~~[^~\n]+~~/,
      /==[^=\n]+==/,
      /\^[^\^\n]+\^/,
      /~[^~\n]+~/,
      /[^\n`*~^=\[\]{}!%#>-]+/,
    ),
  },
});
