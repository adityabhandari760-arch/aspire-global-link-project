'use client';

import React, { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import HTMLFlipBook from 'react-pageflip';
import 'react-pdf/dist/Page/TextLayer.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';

// Serve PDF.js worker locally to avoid external CDN failures
pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

interface PdfFlipbookProps {
  fileUrl: string;
}

const PageComponent = React.forwardRef<HTMLDivElement, { pageNumber: number; shouldRender: boolean }>((props, ref) => {
  return (
    <div ref={ref} className="bg-white overflow-hidden flex items-center justify-center relative shadow-lg">
      {props.shouldRender ? (
        <Page
          pageNumber={props.pageNumber}
          renderTextLayer={false}
          renderAnnotationLayer={false}
          width={450}
          className="pointer-events-none w-full h-full flex flex-col justify-center items-center [&>.react-pdf__Page__canvas]:!w-full [&>.react-pdf__Page__canvas]:!h-full [&>.react-pdf__Page__canvas]:!object-fill"
        />
      ) : (
        <div className="flex animate-pulse items-center justify-center w-full h-full bg-muted/10">
          <span className="text-muted-foreground text-xs font-semibold opacity-30 mt-auto mb-10">PAGE {props.pageNumber}</span>
        </div>
      )}
    </div>
  );
});

PageComponent.displayName = 'PageComponent';

export function PdfFlipbook({ fileUrl }: PdfFlipbookProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [maxReachedPage, setMaxReachedPage] = useState<number>(0);
  const [orientation, setOrientation] = useState<'landscape' | 'portrait'>('landscape');
  const [loadError, setLoadError] = useState<string | null>(null);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setLoadError(null);
    setNumPages(numPages);
  }

  function onDocumentLoadError(err: Error) {
    console.error("Failed to load PDF document:", err);
    setLoadError("Unable to load the magazine PDF right now. Please try again later.");
  }

  const handleFlip = (e: { data: number }) => {
    setCurrentPage(e.data);
    setMaxReachedPage((prev) => Math.max(prev, e.data));
  };

  const handleOrientationChange = (e: { data: 'landscape' | 'portrait' }) => {
    setOrientation(e.data);
  };

  const currentTransform = React.useMemo(() => {
    if (orientation === 'portrait') return 'translateX(0)'; // Portrait handles centering natively!
    if (currentPage === 0) return 'translateX(-25%)';
    if (currentPage >= numPages - 1) return 'translateX(25%)';
    return 'translateX(0)';
  }, [orientation, currentPage, numPages]);

  // Prevent drag and right-click
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  return (
    <div
      className="flex flex-col items-center justify-center w-full min-h-[700px] py-10 no-print user-select-none"
      onContextMenu={handleContextMenu}
      style={{ userSelect: 'none' }}
    >
      <Document
        file={fileUrl}
        onLoadSuccess={onDocumentLoadSuccess}
        onLoadError={onDocumentLoadError}
        className="flex justify-center w-full max-w-4xl"
        loading={
          <div className="flex items-center justify-center h-[565px] animate-pulse text-muted-foreground">
            Loading Magazine...
          </div>
        }
        error={
          <div className="flex flex-col items-center justify-center h-[300px] text-center px-6 text-muted-foreground">
            <p className="font-medium text-foreground mb-2">
              {loadError || "Failed to load PDF file."}
            </p>
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline"
            >
              Open PDF directly
            </a>
          </div>
        }
      >
        {numPages > 0 && (
          <HTMLFlipBook
            width={400}
            height={565}
            size="stretch"
            minWidth={300}
            maxWidth={600}
            minHeight={424}
            maxHeight={848}
            maxShadowOpacity={0.5}
            showCover={true}
            usePortrait={true}
            mobileScrollSupport={true}
            onFlip={handleFlip}
            onChangeOrientation={handleOrientationChange}
            flippingTime={1000}
            className="mx-auto transition-transform duration-[1000ms] ease-in-out"
            style={{ 
              margin: '0 auto',
              transform: currentTransform
            }}
          >
            {Array.from(new Array(numPages), (_, index) => (
              <PageComponent
                key={`page_${index + 1}`}
                pageNumber={index + 1}
                shouldRender={index <= maxReachedPage + 4 || Math.abs(index - currentPage) <= 4}
              />
            ))}
          </HTMLFlipBook>
        )}
      </Document>
    </div>
  );
}
