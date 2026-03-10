import React, { useEffect } from 'react';

interface SEOProps {
    title: string;
    description?: string;
    image?: string;
    url?: string;
    type?: string;
    keywords?: string;
    schema?: any;
}

const SEO: React.FC<SEOProps> = ({
    title,
    description = "Lọ Phim - Xem phim chất lượng cao với giao diện Lọ Phim đặc trưng. Thưởng thức kho phim khổng lồ, đa dạng thể loại.",
    image = "/Assets/logo-1.png",
    url,
    type = "website",
    keywords = "Lọ Phim, lophim, lọ phim, lo phim, ro phim, rophim, phim, xem phim, xem phim online, phim hay, phim vietsub, phim chiếu rạp, phim bộ, phim lẻ, phimmoi, phim moi, phim trung, phim han, phim viet",
    schema
}) => {
    useEffect(() => {
        // Determine the current URL if not provided
        const currentUrl = url || window.location.href;

        // Compute full title
        const fullTitle = title.includes('Lọ Phim') ? title : `${title} - Lọ Phim`;

        // Update Document Title
        document.title = fullTitle;

        // Helper function to dynamically add or update a meta tag
        const setMetaTag = (attrName: string, attrValue: string, content: string) => {
            let element = document.querySelector(`meta[${attrName}="${attrValue}"]`);
            if (!element) {
                element = document.createElement('meta');
                element.setAttribute(attrName, attrValue);
                document.head.appendChild(element);
            }
            element.setAttribute('content', content);
        };

        // Calculate absolute image URL
        const absoluteImage = image.startsWith('http')
            ? image
            : `${window.location.protocol}//${window.location.host}${image.startsWith('/') ? '' : '/'}${image}`;

        // Standard Meta Attributes
        setMetaTag('name', 'description', description);
        setMetaTag('name', 'keywords', keywords);

        // Open Graph attributes
        setMetaTag('property', 'og:title', fullTitle);
        setMetaTag('property', 'og:description', description);
        setMetaTag('property', 'og:image', absoluteImage);
        setMetaTag('property', 'og:url', currentUrl);
        setMetaTag('property', 'og:type', type);
        setMetaTag('property', 'og:site_name', 'Lọ Phim');

        // Twitter attributes
        setMetaTag('name', 'twitter:card', 'summary_large_image');
        setMetaTag('name', 'twitter:title', fullTitle);
        setMetaTag('name', 'twitter:description', description);
        setMetaTag('name', 'twitter:image', absoluteImage);
        setMetaTag('name', 'twitter:url', currentUrl);

        // Update canonical link
        let canonical = document.querySelector(`link[rel="canonical"]`);
        if (!canonical) {
            canonical = document.createElement('link');
            canonical.setAttribute('rel', 'canonical');
            document.head.appendChild(canonical);
        }
        canonical.setAttribute('href', currentUrl);

        // Inject JSON-LD Schema
        if (schema) {
            let script = document.querySelector('script[type="application/ld+json"]');
            if (!script) {
                script = document.createElement('script');
                script.setAttribute('type', 'application/ld+json');
                document.head.appendChild(script);
            }
            script.textContent = JSON.stringify(schema);
        } else {
            // Remove existing schema if no schema provided for this page
            const script = document.querySelector('script[type="application/ld+json"]');
            if (script) script.remove();
        }

    }, [title, description, image, url, type, keywords, schema]);

    return null;
};

export default SEO;
