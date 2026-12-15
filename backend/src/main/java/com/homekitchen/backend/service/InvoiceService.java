package com.homekitchen.backend.service;

import com.homekitchen.backend.model.Order;
import com.homekitchen.backend.model.OrderItem;

import com.lowagie.text.*;
import com.lowagie.text.pdf.*;

import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.Collections;
import java.util.List;

@Service
public class InvoiceService {

    public ByteArrayInputStream generateInvoice(
            Order order
    ) {

        Document document =
                new Document(

                        // THERMAL RECEIPT SIZE
                        new Rectangle(260, 550),

                        10,
                        10,
                        10,
                        10
                );

        ByteArrayOutputStream out =
                new ByteArrayOutputStream();

        try {

            PdfWriter.getInstance(
                    document,
                    out
            );

            document.open();

            // =====================================
            // FONTS
            // =====================================

            Font titleFont =
                    FontFactory.getFont(
                            FontFactory.HELVETICA_BOLD,
                            16
                    );

            Font normalFont =
                    FontFactory.getFont(
                            FontFactory.HELVETICA,
                            8
                    );

            Font boldFont =
                    FontFactory.getFont(
                            FontFactory.HELVETICA_BOLD,
                            9
                    );

            Font sectionFont =
                    FontFactory.getFont(
                            FontFactory.HELVETICA_BOLD,
                            11
                    );

            Font totalFont =
                    FontFactory.getFont(
                            FontFactory.HELVETICA_BOLD,
                            13
                    );

            // =====================================
            // HEADER
            // =====================================

            Paragraph restaurant =
                    new Paragraph(
                            "Home-Kitchen",
                            titleFont
                    );

            restaurant.setAlignment(
                    Element.ALIGN_CENTER
            );

            document.add(restaurant);

            Paragraph address =
                    new Paragraph(
                            "56 Civic Center, Mumbai\n"
                                    + "Contact: 9579283106\n"
                                    + "GSTIN: 27ABCDE1234F1Z5",
                            normalFont
                    );

            address.setAlignment(
                    Element.ALIGN_CENTER
            );

            document.add(address);

            document.add(
                    new Paragraph(
                            "------------------------------------------------------------"
                    )
            );

            // =====================================
            // INVOICE TITLE
            // =====================================

            Paragraph invoiceTitle =
                    new Paragraph(
                            "INVOICE",
                            sectionFont
                    );

            invoiceTitle.setAlignment(
                    Element.ALIGN_CENTER
            );

            document.add(invoiceTitle);

            // =====================================
            // ORDER DETAILS CENTERED
            // =====================================

            DateTimeFormatter formatter =
                    DateTimeFormatter.ofPattern(
                            "dd MMM yyyy hh:mm a"
                    );

            Paragraph invoiceNo =
                    new Paragraph(
                            "Invoice No: INV-"
                                    + order.getId(),
                            boldFont
                    );

            invoiceNo.setAlignment(
                    Element.ALIGN_CENTER
            );

            document.add(invoiceNo);

            Paragraph customer =
                    new Paragraph(
                            "Customer: "
                                    + order.getCustomerName(),
                            boldFont
                    );

            customer.setAlignment(
                    Element.ALIGN_CENTER
            );

            document.add(customer);

            Paragraph phone =
                    new Paragraph(
                            "Phone: "
                                    + order.getContact(),
                            boldFont
                    );

            phone.setAlignment(
                    Element.ALIGN_CENTER
            );

            document.add(phone);

            String formattedDate = order.getCreatedAt() != null
                    ? order.getCreatedAt().format(formatter)
                    : "N/A";

            Paragraph date =
                    new Paragraph(
                            formattedDate,
                            normalFont
                    );

            date.setAlignment(
                    Element.ALIGN_CENTER
            );

            document.add(date);

            document.add(
                    new Paragraph(
                            "------------------------------------------------------------"
                    )
            );

            // =====================================
            // ITEMS TABLE
            // =====================================

            PdfPTable itemsTable =
                    new PdfPTable(3);

            itemsTable.setWidthPercentage(100);

            itemsTable.setWidths(
                    new int[]{5, 2, 3}
            );

            PdfPCell h1 =
                    createHeaderCell(
                            "Item",
                            boldFont
                    );

            PdfPCell h2 =
                    createCenteredHeaderCell(
                            "Qty",
                            boldFont
                    );

            PdfPCell h3 =
                    createRightHeaderCell(
                            "Price",
                            boldFont
                    );

            itemsTable.addCell(h1);
            itemsTable.addCell(h2);
            itemsTable.addCell(h3);

            double subtotal = 0;

            List<OrderItem> items = order.getItems() != null
                    ? order.getItems()
                    : Collections.emptyList();

            for (OrderItem item : items) {

                double itemTotal =
                        item.getPrice()
                                * item.getQuantity();

                subtotal += itemTotal;

                itemsTable.addCell(
                        createItemCell(
                                item.getFoodName(),
                                normalFont
                        )
                );

                itemsTable.addCell(
                        createCenteredCell(
                                String.valueOf(
                                        item.getQuantity()
                                ),
                                normalFont
                        )
                );

                itemsTable.addCell(
                        createRightCell(
                                String.format(
                                        "%.2f",
                                        itemTotal
                                ),
                                normalFont
                        )
                );
            }

            document.add(itemsTable);

            document.add(
                    new Paragraph(
                            "------------------------------------------------------------"
                    )
            );

            // =====================================
            // GST SECTION
            // =====================================

            double cgst =
                    subtotal * 0.025;

            double sgst =
                    subtotal * 0.025;

            double total =
                    subtotal + cgst + sgst;

            PdfPTable gstTable =
                    new PdfPTable(2);

            gstTable.setWidthPercentage(100);

            gstTable.setWidths(
                    new int[]{6, 4}
            );

            gstTable.addCell(
                    createBorderlessCell(
                            "Subtotal",
                            normalFont
                    )
            );

            gstTable.addCell(
                    createRightCell(
                            String.format(
                                    "%.2f",
                                    subtotal
                            ),
                            normalFont
                    )
            );

            gstTable.addCell(
                    createBorderlessCell(
                            "CGST (2.5%)",
                            normalFont
                    )
            );

            gstTable.addCell(
                    createRightCell(
                            String.format(
                                    "%.2f",
                                    cgst
                            ),
                            normalFont
                    )
            );

            gstTable.addCell(
                    createBorderlessCell(
                            "SGST (2.5%)",
                            normalFont
                    )
            );

            gstTable.addCell(
                    createRightCell(
                            String.format(
                                    "%.2f",
                                    sgst
                            ),
                            normalFont
                    )
            );

            document.add(gstTable);

            document.add(
                    new Paragraph(
                            "------------------------------------------------------------"
                    )
            );

            // =====================================
            // TOTAL SECTION
            // =====================================

            PdfPTable totalTable =
                    new PdfPTable(2);

            totalTable.setWidthPercentage(100);

            totalTable.setWidths(
                    new int[]{5, 5}
            );

            totalTable.addCell(
                    createBorderlessCell(
                            "TOTAL",
                            totalFont
                    )
            );

            totalTable.addCell(
                    createRightCell(
                            String.format(
                                    "%.2f",
                                    total
                            ),
                            totalFont
                    )
            );

            document.add(totalTable);

            document.add(
                    new Paragraph(
                            "------------------------------------------------------------"
                    )
            );

            // =====================================
            // FOOTER
            // =====================================

            Paragraph thanks =
                    new Paragraph(
                            "THANK YOU! VISIT AGAIN",
                            boldFont
                    );

            thanks.setAlignment(
                    Element.ALIGN_CENTER
            );

            document.add(thanks);

            document.add(
                    new Paragraph(
                            "------------------------------------------------------------"
                    )
            );

            document.close();

        } catch (Exception e) {
            if (document.isOpen()) {
                document.close();
            }
            throw new RuntimeException("Failed to generate invoice PDF", e);
        }

        return new ByteArrayInputStream(
                out.toByteArray()
        );
    }

    // =========================================
    // HELPER METHODS
    // =========================================

    private PdfPCell createBorderlessCell(
            String text,
            Font font
    ) {

        PdfPCell cell =
                new PdfPCell(
                        new Phrase(text, font)
                );

        cell.setBorder(
                Rectangle.NO_BORDER
        );

        cell.setPadding(2);

        return cell;
    }

    private PdfPCell createHeaderCell(
            String text,
            Font font
    ) {

        PdfPCell cell =
                new PdfPCell(
                        new Phrase(text, font)
                );

        cell.setBorder(
                Rectangle.BOTTOM
        );

        cell.setPadding(3);

        return cell;
    }

    private PdfPCell createCenteredHeaderCell(
            String text,
            Font font
    ) {

        PdfPCell cell =
                new PdfPCell(
                        new Phrase(text, font)
                );

        cell.setHorizontalAlignment(
                Element.ALIGN_CENTER
        );

        cell.setBorder(
                Rectangle.BOTTOM
        );

        cell.setPadding(3);

        return cell;
    }

    private PdfPCell createRightHeaderCell(
            String text,
            Font font
    ) {

        PdfPCell cell =
                new PdfPCell(
                        new Phrase(text, font)
                );

        cell.setHorizontalAlignment(
                Element.ALIGN_RIGHT
        );

        cell.setBorder(
                Rectangle.BOTTOM
        );

        cell.setPadding(3);

        return cell;
    }

    private PdfPCell createItemCell(
            String text,
            Font font
    ) {

        PdfPCell cell =
                new PdfPCell(
                        new Phrase(text, font)
                );

        cell.setBorder(
                Rectangle.NO_BORDER
        );

        cell.setPadding(2);

        return cell;
    }

    private PdfPCell createCenteredCell(
            String text,
            Font font
    ) {

        PdfPCell cell =
                new PdfPCell(
                        new Phrase(text, font)
                );

        cell.setHorizontalAlignment(
                Element.ALIGN_CENTER
        );

        cell.setBorder(
                Rectangle.NO_BORDER
        );

        cell.setPadding(2);

        return cell;
    }

    private PdfPCell createRightCell(
            String text,
            Font font
    ) {

        PdfPCell cell =
                new PdfPCell(
                        new Phrase(text, font)
                );

        cell.setHorizontalAlignment(
                Element.ALIGN_RIGHT
        );

        cell.setBorder(
                Rectangle.NO_BORDER
        );

        cell.setPadding(2);

        return cell;
    }
}