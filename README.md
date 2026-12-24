# Christmas Tree Studio

**Create. Customize. Celebrate.**

Christmas Tree Studio is an interactive 3D Christmas tree customization experience built to bring the festive spirit to life. Users can explore a 3D Christmas tree, personalize it with decorations, experiment with lighting, and create their own festive designs.

The project combines real-time 3D rendering, interactive controls, and a festive visual experience in a modern web application.

## Live Demo

**Live Website:** https://christmas-tree-studio-cts.vercel.app/

## Features

- **Interactive 3D Christmas Tree** – Explore and rotate the Christmas tree in a 3D environment.
- **Tree Customization** – Personalize the appearance of your Christmas tree.
- **Decoration System** – Add, select, move, customize, and remove decorations.
- **Lighting Controls** – Experiment with different lighting styles and intensity.
- **Snowfall Animation** – Enjoy a festive environment with animated snowfall.
- **Camera Controls** – Rotate, zoom, and explore your creation.
- **Save Your Design** – Save your customized tree locally.
- **Export Your Creation** – Download your Christmas tree design as an image.
- **Responsive Interface** – Designed to provide an enjoyable experience across different screen sizes.

## Tech Stack

| Technology | Purpose |
|---|---|
| React | Building the user interface |
| Vite | Development server and build tool |
| Three.js | 3D rendering |
| React Three Fiber | Integrating Three.js with React |
| Drei | 3D helpers and controls |
| GSAP | Smooth animations and transitions |
| Zustand | Application state management |
| Lucide React | Interface icons |
| CSS | Styling and responsive layouts |
| LocalStorage | Local design persistence |
| Vercel | Deployment and hosting |

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/ShyamAnand007/Christmas-Tree-Studio-CTS-.git
```

**2. Navigate to the project directory**

```bash
cd christmas-tree-studio
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

**5. Open the application**

Visit the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

## Deployment

The project is deployed using **Vercel**.

To deploy your own version:

1. Push the project to a GitHub repository.
2. Import the repository into Vercel.
3. Configure the project as a Vite application.
4. Set the build command to `npm run build`.
5. Set the output directory to `dist`.
6. Deploy the project.

Vercel automatically builds and deploys new changes whenever the connected GitHub repository is updated.

## Project Structure

```text
christmas-tree-studio/
│
├── public/
│   └── models/
│
├── src/
│   ├── components/
│   ├── scenes/
│   ├── store/
│   ├── styles/
│   ├── App.jsx
│   └── main.jsx
│
├── index.html
├── package.json
└── vite.config.js
```


## Future Improvements

- Higher-detail photorealistic 3D tree models.
- More realistic branch-level decoration placement.
- Improved drag-and-drop interactions.
- Enhanced lighting and post-processing effects.
- Improved design sharing and persistence.
- Additional tree styles, decorations, and customization options.

## Acknowledgements

Built as a creative web development project exploring interactive 3D experiences, frontend development, and real-time rendering.

---

**Christmas Tree Studio**  
*Make your own Christmas magic.*