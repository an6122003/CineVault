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
    description = "CineVault - A Front-End Demo Showcase Project.",
    image = "/Assets/logo.png",
    url,
    type = "website",
    keywords = "CineVault, portfolio, react frontend, modern ui, glassmorphism, web app demo, tailwind css",
    schema
}) => {
    useEffect(() => {
        // Determine the current URL if not provided
        const currentUrl = url || window.location.href;

        // Compute full title
        const fullTitle = title.includes('CineVault') ? title : `${title} - CineVault`;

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
        setMetaTag('property', 'og:site_name', 'CineVault');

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
