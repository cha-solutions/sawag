# 🚀 Deployment Guide: N'Junior Next.js

Follow these steps to take your store live.

## 1. Hosting on Vercel (Recommended & Free)
Next.js is built by Vercel, so their platform is the fastest and easiest way to deploy.

### Steps:
1.  **Create a Vercel Account**: Go to [Vercel.com](https://vercel.com) and sign up with your GitLab/GitHub account.
2.  **Import Project**: Click "Add New" -> "Project" and select your GitLab repository.
3.  **Environment Variables**: During the "Configure Project" step, copy-paste ALL variables from your `.env.local` file:
    *   `NEXT_PUBLIC_SUPABASE_URL`
    *   `NEXT_PUBLIC_SUPABASE_ANON_KEY`
    *   `SUPABASE_SERVICE_ROLE_KEY`
4.  **Deploy**: Click "Deploy". Vercel will build your app and give you a free `vercel.app` URL (e.g., `n-junior.vercel.app`).

> [!TIP]
> **GitLab Group Repository missing?**
> If your project is in a GitLab Group (and not your personal namespace), Vercel might not see it at first. 
> 1. In Vercel, go to **Settings > Git**.
> 2. Disconnect and **Reconnect GitLab**.
> 3. During the reconnection, ensure you check the box for **"Grant access to all groups/organizations"** (or specifically select your group).
> 4. Alternatively, use the **"Import via Git URL"** option on the import page and paste your repository's URL.

---

## 2. Setting up a .dz Domain 🇩🇿
While Vercel is free, a `.dz` domain is a paid service managed by **NIC.dz**.

### What you need to know:
*   **Cost**: Usually between **800 DZD and 1500 DZD per year**.
*   **Availability**: You can register domains like `njunior.com.dz` (requires Commercial Registry/Registre de Commerce) or `njunior.dz`.
*   **Where to buy**:
    *   **Direct**: [NIC.dz](http://www.nic.dz) (Manual process, payment at the bank/post office).
    *   **Registrars**: [Webhoster.dz](https://www.webhoster.dz), [Icosnet](https://www.icosnet.com.dz), or [Hébergement-dz](https://www.hebergement-dz.com). These are often easier as you can pay via CIB/Edahabia.

### Connecting .dz to Vercel:
1.  In Vercel Dashboard, go to **Settings > Domains**.
2.  Add your domain (e.g., `njunior.dz`).
3.  Vercel will give you **DNS Records** (A and CNAME).
4.  Copy these into your domain registrar's DNS management panel (e.g., in your Webhoster.dz account).

---

## 3. SEO & Branding
*   **SSL**: Vercel provides a free SSL certificate (HTTPS) automatically for any domain.
*   **Metadata**: Your site already includes SEO metadata, but ensure you update the `title` and `description` in `app/layout.tsx` before going live.

---

**Need help with the DNS settings?** Once you buy the domain, I can guide you through the exact records to copy!
