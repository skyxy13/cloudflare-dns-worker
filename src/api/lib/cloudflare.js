// src/lib/cloudflare.js

const CLOUDFLARE_API_BASE = 'https://api.cloudflare.com/client/v4';

async function cfRequest(endpoint, method, apiToken, body = null) {
    const options = {
        method,
        headers: {
            'Authorization': `Bearer ${apiToken}`,
            'Content-Type': 'application/json',
        },
    };
    if (body) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(`${CLOUDFLARE_API_BASE}${endpoint}`, options);
    return response.json();
}

/**
 * Creates a DNS record in a Cloudflare zone.
 * @param {string} zoneId - The ID of the Cloudflare zone.
 * @param {string} apiToken - The Cloudflare API token.
 * @param {object} recordData - The DNS record data { type, name, content, ttl }.
 * @returns {Promise<object>} The API response from Cloudflare.
 */
export async function createCfDnsRecord(zoneId, apiToken, { type, name, content, ttl }) {
    const endpoint = `/zones/${zoneId}/dns_records`;
    const body = { type, name, content, ttl, proxied: false }; // Or handle proxy status as needed
    return cfRequest(endpoint, 'POST', apiToken, body);
}

/**
 * Updates an existing DNS record in a Cloudflare zone.
 * @param {string} zoneId - The ID of the Cloudflare zone.
 * @param {string} recordId - The ID of the DNS record to update.
 * @param {string} apiToken - The Cloudflare API token.
 * @param {object} recordData - The updated DNS record data.
 * @returns {Promise<object>} The API response.
 */
export async function updateCfDnsRecord(zoneId, recordId, apiToken, { type, name, content, ttl }) {
     const endpoint = `/zones/${zoneId}/dns_records/${recordId}`;
     const body = { type, name, content, ttl };
     return cfRequest(endpoint, 'PUT', apiToken, body);
}

/**
 * Deletes a DNS record from a Cloudflare zone.
 * @param {string} zoneId - The ID of the Cloudflare zone.
 * @param {string} recordId - The ID of the DNS record to delete.
 * @param {string} apiToken - The Cloudflare API token.
 * @returns {Promise<object>} The API response.
 */
export async function deleteCfDnsRecord(zoneId, recordId, apiToken) {
    const endpoint = `/zones/${zoneId}/dns_records/${recordId}`;
    return cfRequest(endpoint, 'DELETE', apiToken);
}