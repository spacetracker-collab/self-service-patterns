# Self-Service Design Patterns in Online Channels (CBOACR)

An interactive companion website and pattern-language explorer for **Ramkumar Iyer's** GuruPLOP 2013 paper:  
**"Self-Service Design Patterns in Online Channels"** (*Cognizant Technology Solutions*).

## Core Framework: CBOACR
> **Customers** engage in **Behaviors** to satisfy **Objectives** with **Aids** on the **Channel** to build **Relationship**.

## Features
- **Interactive CBOACR Explorer**: Explore the 5 dimensions (Behavior, Aid, Customer, Channel, Relationship), real-world utility & banking scenarios, and build custom self-service statements.
- **Clickable Pattern Language Map**: Interactive SVG recreation of Figure 2 with all 19 patterns, shape/color encoding, force annotations, dimension & force filters, guided architecture tours, and live path traversal history.
- **19 Interactive Pattern Simulators**: Every pattern includes the full paper specification (context, problem, forces, solution, known uses, negative consequences & mitigations, confidence level) paired with a live JavaScript micro-UI demonstrating how it works.
- **Forces Matrix & Architecture Builder**: Explore all 15 forces (`TIME`, `KNOW`, `COMP`, `CPLX`, `COGN`, `OBJ`, `ASYNC`, `AIDS`, `LEARN`, `CAP`, `HETER`, `COST`, `TERM`, `ONLN`, `TRUST`) and compose a custom self-service stack.

## Hosting on GitHub Pages
This site uses pure static HTML, CSS, and vanilla JavaScript with zero build steps.

1. Push the contents of this directory to a GitHub repository.
2. Go to **Settings → Pages** in your repository.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
4. Your interactive companion site will be live at `https://<username>.github.io/<repo-name>/`.

## Reference
Ramkumar Iyer. 2013. *Self Service Design Patterns in Digital Channels*. GuruPLOP.
