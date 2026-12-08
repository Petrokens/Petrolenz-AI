/** md-to-pdf config for Petrolenz module documentation PDFs */
module.exports = {
  stylesheet: [require('path').join(__dirname, 'module-doc.css')],
  pdf_options: {
    format: 'A4',
    printBackground: true,
    margin: {
      top: '16mm',
      right: '14mm',
      bottom: '16mm',
      left: '14mm',
    },
  },
  body_class: ['module-doc'],
};
