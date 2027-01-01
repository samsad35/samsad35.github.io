/* =========================================================
   Publications — the single source of truth.
   To add a paper, copy one block and edit it. Newest first.

   type:      "conference" | "journal" | "preprint"
   selected:  true  -> shown on the home page and under "Selected"
   badges:    extra text after the venue, e.g. ["Long Format Track"]
   media:     main thumbnail  { src, video?: true, poster? }
   hover:     optional image shown on mouse-over (same format)
   cover:     true -> thumbnail fills the frame (photos, faces)
   short:     name shown in the research graph
   themes:    ids from window.THEMES (bottom of this file)
   "Samir Sadok" is bolded automatically in the author list.
   ========================================================= */

window.PUBLICATIONS = [
    {
        year: 2026,
        title: "GLaS-JEPA: Gaussian-Regularized Speech SSL Without Engineered Prediction Targets",
        short: "GLaS-JEPA",
        themes: ["ssl"],
        url: "https://arxiv.org/abs/2609.37798",
        authors: "Gaspard Botté, Séverin Baroudi, Samir Sadok, Thomas Hueber, Xavier Alameda-Pineda, Ricard Marxer, Mirco Ravanelli",
        venue: "arXiv",
        type: "preprint",
        links: [{ label: "arXiv", url: "https://arxiv.org/abs/2609.37798" }],
        abstract: "GLaS-JEPA simplifies speech self-supervised learning by directly predicting masked continuous representations with SIGReg to prevent collapse, achieving state-of-the-art performance without contrastive learning, discrete targets, or EMA encoders.",
        media: { src: "images/web/glasjepa-1.webp" },
        hover: { src: "images/web/glasjepa-2.webp" }
    },
    {
        year: 2026,
        title: "InsideSSL: Understanding Self-Supervised Speech Representations using a Model-Centric Perspective",
        short: "InsideSSL",
        themes: ["ssl", "interp"],
        url: "https://arxiv.org/abs/2607.06392",
        authors: "Samir Sadok, Xavier Alameda-Pineda",
        venue: "INTERSPEECH",
        type: "conference",
        oral: true,
        badges: ["Long Format Track"],
        selected: true,
        links: [
            { label: "arXiv", url: "https://arxiv.org/abs/2607.06392" },
            { label: "Project page", url: "https://samsad35.github.io/audio-ssl-dynamics-site/" }
        ],
        abstract: "This study provides a layer-wise analysis of speech SSL models (Wav2Vec2, HuBERT, and WavLM), characterizing their compression, geometry, and robustness properties while assessing cross-layer functional transferability to reveal how their internal structure shapes the encoding of phonemes, pitch, and speaker identity.",
        media: { src: "images/web/insideSSL-1.webp" },
        hover: { src: "images/web/insideSSL-2.mp4", video: true, poster: "images/web/insideSSL-2-poster.webp" }
    },
    {
        year: 2026,
        title: "From Tokens to Faces: Investigating Discrete Speech Representations for 3D Facial Animation",
        short: "Tokens to Faces",
        themes: ["gen", "multimodal"],
        url: "https://arxiv.org/abs/2606.13630",
        authors: "Pedro R. Correa, Olivier Perrotin, Samir Sadok, Paula D. P. Costa, Thomas Hueber",
        venue: "INTERSPEECH",
        type: "conference",
        links: [
            { label: "arXiv", url: "https://arxiv.org/abs/2606.13630" },
            { label: "Project page", url: "https://prodcor.github.io/Token-to-Face/" }
        ],
        abstract: "Evaluating four speech representation families for 3D facial synthesis, we found that phonetic encoding in semantic and label-based representations is vital for accurate facial animation. Building on this, we introduce an AVTTS pipeline using shared discrete representations to simultaneously decode high-quality speech and 3D facial motion.",
        cover: true,
        media: { src: "images/web/face-2.mp4", video: true, poster: "images/web/face-2-poster.webp" },
        hover: { src: "images/web/face-2.webp" }
    },
    {
        year: 2026,
        title: "HybridCodec: Modeling Discrete and Continuous Representations For Efficient Speech Language Models",
        short: "HybridCodec",
        themes: ["codec", "gen"],
        url: "https://arxiv.org/abs/2606.27627",
        authors: "Artem Ploujnikov*, Francesco Verdini*, Samir Sadok, Mirco Ravanelli",
        venue: "INTERSPEECH",
        type: "conference",
        oral: true,
        links: [{ label: "arXiv", url: "https://arxiv.org/abs/2606.27627" }],
        abstract: "To address discretization loss in multimodal LLMs, we propose a hybrid framework combining temporally compressed discrete tokens with dimensionality-reduced continuous residuals via a focal modulation codec.",
        media: { src: "images/web/hybrid-1.webp" },
        hover: { src: "images/web/hybrid-2.webp" }
    },
    {
        year: 2026,
        title: "The Equalizer: Introducing Shape-Gain Decomposition in Neural Audio Codecs",
        short: "Equalizer",
        themes: ["codec", "interp"],
        url: "https://arxiv.org/abs/2602.15491v1",
        authors: "Samir Sadok*, Laurent Girin*, Xavier Alameda-Pineda",
        venue: "arXiv",
        type: "preprint",
        links: [
            { label: "arXiv", url: "https://arxiv.org/abs/2602.15491v1" },
            { label: "Interactive page", url: "https://samsad35.github.io/equalizer-page/" }
        ],
        abstract: "Neural audio codecs jointly encode gain and shape in a single latent space, making them sensitive to level variations and inefficient in bitrate–distortion performance. We introduce a shape–gain decomposition that separately quantizes the gain and processes the normalized shape with the codec, significantly improving efficiency and reducing complexity.",
        media: { src: "images/web/equalizer-Equalizer-Laurent.webp" },
        hover: { src: "images/web/equalizer-equalizer-2.webp" }
    },
    {
        year: 2026,
        title: "SocialBench: Evaluating Multimodal Perception, Understanding, and Reasoning in Social Settings",
        short: "SocialBench",
        themes: ["multimodal", "llm"],
        authors: "M. Attwood, Samir Sadok, Stéphane Lathuilière, Xavier Alameda-Pineda",
        venue: "Preprint",
        type: "preprint"
    },
    {
        year: 2026,
        title: "FlowMIX: Interpretable Cooperative Control for Bus Signal Priority",
        short: "FlowMIX",
        themes: ["interp", "llm"],
        url: "https://ferielsadok.github.io/FlowMIX/",
        authors: "Feriel Sadok, Nadir Farhi, Meriem Bouali, Samir Sadok",
        venue: "Preprint",
        type: "preprint",
        links: [{ label: "Project page", url: "https://ferielsadok.github.io/FlowMIX/" }],
        abstract: "Urban traffic signal control must balance the mobility needs of general traffic and public transportation across interconnected intersections. Existing bus-priority approaches often remain locally focused, with limited coordination between neighboring intersections, while passenger-oriented objectives and interpretable decision-making are rarely addressed jointly. This paper proposes FlowMIX, a bus-priority traffic signal control method based on QMIX, a cooperative multi-agent reinforcement learning framework. FlowMIX considers a two-way urban arterial corridor of interconnected signalized intersections, where agents account for coupled traffic conditions, neighboring congestion, dedicated bus lanes, and varying bus occupancy. A person-delay-oriented reward and bus-priority constraints balance public transport needs with overall traffic efficiency. Through centralized training and decentralized execution, intersections learn coordinated policies while making decisions from local observations. To improve transparency, a post-hoc explainability module combines sub-reward attribution with Large Language Model reasoning to generate human-readable explanations of control decisions. The proposed framework integrates cooperative reinforcement learning, occupancy-aware bus priority, and explainable artificial intelligence, providing a more coordinated, passenger-aware, and transparent approach to traffic signal control in modern transportation networks.",
        media: { src: "images/web/flowmix-pareto.webp" },
        hover: { src: "images/web/flowmix-overview.webp" }
    },
    {
        year: 2026,
        title: "Residual tokens enhance masked autoencoders for speech modeling",
        short: "RT-MAE",
        themes: ["ssl", "control", "gen", "interp"],
        url: "https://samsad35.github.io/site-residual/",
        authors: "Samir Sadok*, Stéphane Lathuilière, Xavier Alameda-Pineda",
        venue: "ICASSP",
        type: "conference",
        oral: true,
        links: [
            { label: "arXiv", url: "https://arxiv.org/abs/2601.19399v1" },
            { label: "Project page", url: "https://samsad35.github.io/site-residual/" }
        ],
        abstract: "RT-MAE leverages Perceiver-style cross-attention to extract unsupervised residual tokens that capture natural speech nuances like timbre and emotion. A dropout-based regularization strategy (τ) ensures these tokens enhance expressivity without compromising the interpretability or controllability of explicit attributes.",
        media: { src: "images/residual/residual-1.svg" },
        hover: { src: "images/residual/residual.svg" }
    },
    {
        year: 2025,
        title: "Bringing Interpretability to Neural Audio Codecs",
        short: "Codec interpretability",
        themes: ["codec", "interp"],
        url: "https://arxiv.org/abs/2506.04492",
        authors: "Samir Sadok*, Julien Hauret*, Eric Bavu",
        venue: "INTERSPEECH",
        type: "conference",
        oral: true,
        links: [{ label: "arXiv", url: "https://arxiv.org/abs/2506.04492" }],
        abstract: "Neural audio codecs efficiently encode continuous speech waveforms into low-rate discrete units but often lack interpretability because they are optimized mainly for reconstruction. This work introduces a two-step approach—analysis and synthesis—using AnCoGen to understand how speech attributes (content, identity, pitch) are encoded and to extract them directly from codec tokens.",
        media: { src: "images/web/Bringing-synthesis.webp" },
        hover: { src: "images/web/Bringing-analysis.webp" }
    },
    {
        year: 2025,
        title: "AnCoGen: Analysis, Control and Generation of Speech with a Masked Autoencoder",
        short: "AnCoGen",
        themes: ["control", "gen", "interp", "ssl"],
        url: "https://samsad35.github.io/site-ancogen/",
        authors: "Samir Sadok, Simon Leglaive, Laurent Girin, Gaël Richard, Xavier Alameda-Pineda",
        venue: "ICASSP",
        type: "conference",
        selected: true,
        links: [
            { label: "arXiv", url: "https://arxiv.org/abs/2501.05332" },
            { label: "Project page", url: "https://samsad35.github.io/site-ancogen/" }
        ],
        abstract: "This article presents AnCoGen, a unified masked-autoencoder model that can analyze, control, and generate speech from key attributes such as speaker identity, pitch, content, and signal quality, demonstrating strong performance across analysis-resynthesis, pitch estimation and modification, and speech enhancement tasks.",
        media: { src: "images/ancogen/overview.svg" },
        hover: { src: "images/ancogen/2.svg" }
    },
    {
        year: 2025,
        title: "A vector quantized masked autoencoder for audiovisual speech emotion recognition",
        short: "VQ-MAE-AV",
        themes: ["ssl", "emotion", "multimodal"],
        url: "https://samsad35.github.io/VQ-MAE-AudioVisual/",
        authors: "Samir Sadok, Simon Leglaive, Renaud Séguier",
        venue: "Computer Vision and Image Understanding (CVIU)",
        type: "journal",
        selected: true,
        links: [
            { label: "arXiv", url: "https://arxiv.org/abs/2305.03568" },
            { label: "Project page", url: "https://samsad35.github.io/VQ-MAE-AudioVisual/" }
        ],
        abstract: "This paper introduces VQ-MAE-AV, a self-supervised multimodal model that learns discrete audiovisual speech representations via masked autoencoders and vector-quantized VAEs, enabling state-of-the-art emotion recognition with minimal labeled data.",
        media: { src: "images/VQ-MAE-AV/1.svg" },
        hover: { src: "images/VQ-MAE-AV/2.svg" }
    },
    {
        year: 2025,
        title: "Can AI Decode the Circumplex Model of Affect? A Data-driven Study",
        short: "Circumplex",
        themes: ["emotion", "multimodal", "interp"],
        url: "https://centralesupelec.hal.science/hal-05085528/",
        authors: "Amdjed Belaref, Samir Sadok, Karim M Ibrahim, Zineb Noumir, Renaud Seguier",
        venue: "ICPR",
        type: "conference",
        links: [{ label: "HAL", url: "https://centralesupelec.hal.science/hal-05085528/" }],
        abstract: "This study uses Transformer-based models on text and audio to uncover emotional latent spaces, showing that multimodal representations more closely replicate Russell’s circumplex model of affect and highlighting the benefits of combining modalities in emotion analysis.",
        media: { src: "images/web/russel-russel.webp" },
        hover: { src: "images/web/russel-russellbased_filter.webp" }
    },
    {
        year: 2024,
        title: "A multimodal dynamical variational autoencoder for audiovisual speech representation learning",
        short: "MDVAE",
        themes: ["interp", "control", "gen", "emotion", "multimodal"],
        url: "https://samsad35.github.io/site-mdvae/",
        authors: "Samir Sadok, Simon Leglaive, Laurent Girin, Xavier Alameda-Pineda, Renaud Séguier",
        venue: "Neural Networks",
        type: "journal",
        selected: true,
        links: [
            { label: "arXiv", url: "https://arxiv.org/abs/2305.03582" },
            { label: "Project page", url: "https://samsad35.github.io/site-mdvae/" }
        ],
        abstract: "This paper introduces MDVAE, a multimodal and dynamical variational autoencoder that learns disentangled audiovisual speech representations by separating static, dynamic, modality-specific, and shared latent factors through a two-stage unsupervised training pipeline—leveraging VQ-VAE features—and demonstrates strong performance in speech manipulation, audiovisual denoising, and low-label emotion recognition.",
        cover: true,
        media: { src: "images/web/mdvae-emotions_interpolation.mp4", video: true, poster: "images/web/mdvae-emotions_interpolation-poster.webp" },
        hover: { src: "images/web/mdvae-gif-4.mp4", video: true, poster: "images/web/mdvae-gif-4-poster.webp" }
    },
    {
        year: 2023,
        title: "A vector quantized masked autoencoder for speech emotion recognition",
        short: "VQ-MAE-S",
        themes: ["ssl", "emotion"],
        url: "https://samsad35.github.io/VQ-MAE-Speech/",
        authors: "Samir Sadok, Simon Leglaive, Renaud Séguier",
        venue: "ICASSP Workshop",
        type: "conference",
        links: [
            { label: "arXiv", url: "https://arxiv.org/abs/2304.11117" },
            { label: "Project page", url: "https://samsad35.github.io/VQ-MAE-Speech/" }
        ],
        abstract: "This paper presents VQ-MAE-S, a self-supervised speech model combining masked autoencoders and vector-quantized VAEs, which, when pre-trained on VoxCeleb2 and fine-tuned on emotional speech, achieves state-of-the-art performance in speech emotion recognition.",
        media: { src: "images/VQ-MAE-A/1.svg" },
        hover: { src: "images/VQ-MAE-A/2.svg" }
    },
    {
        year: 2023,
        title: "Learning and controlling the source-filter representation of speech with a variational autoencoder",
        short: "SF-VAE",
        themes: ["interp", "control", "gen"],
        url: "https://samsad35.github.io/site-sfvae/",
        authors: "Samir Sadok, Simon Leglaive, Laurent Girin, Xavier Alameda-Pineda, Renaud Séguier",
        venue: "Speech Communication",
        type: "journal",
        links: [
            { label: "arXiv", url: "https://arxiv.org/abs/2204.07075" },
            { label: "Project page", url: "https://samsad35.github.io/site-sfvae/" }
        ],
        abstract: "This work demonstrates that a VAE trained on unlabeled speech naturally encodes source-filter factors in orthogonal latent subspaces, allowing accurate, independent control of fundamental frequency and formants for speech transformation using only a few seconds of labeled synthetic data.",
        media: { src: "images/web/sf-vae-source-filter-vae.webp" },
        hover: { src: "images/web/sf-vae-pitch_viz.mp4", video: true, poster: "images/web/sf-vae-pitch_viz-poster.webp" }
    }
];

/* Research themes shown in the graph on the Research page. */
window.THEMES = [
    { id: "interp",     label: "Interpretability" },
    { id: "control",    label: "Controllability" },
    { id: "gen",        label: "Generation" },
    { id: "ssl",        label: "Self-supervised learning" },
    { id: "codec",      label: "Neural audio codecs" },
    { id: "emotion",    label: "Emotion" },
    { id: "multimodal", label: "Audiovisual & multimodal" },
    { id: "llm",        label: "LLMs" }
];

/* Blog posts, shown as diamonds in the research map. */
window.BLOGS = [
    {
        title: "The Equalizer",
        short: "The Equalizer",
        url: "https://samsad35.github.io/equalizer-page/",
        date: "January 2027",
        themes: ["codec", "interp"]
    },
    {
        title: "A clock inside every word",
        short: "A clock inside every word",
        url: "https://samsad35.github.io/clock-ssl/",
        date: "December 2026",
        themes: ["ssl", "interp"]
    },
    {
        title: "Where does the noise go?",
        short: "Where does the noise go?",
        url: "https://samsad35.github.io/tts-blog/",
        date: "December 2026",
        themes: ["gen", "interp"]
    }
];

/* Google Scholar citations, copied by hand from the profile.
   Update the numbers (and "updated") from time to time. */
window.CITATIONS = {
    profile: "https://scholar.google.com/citations?user=1ruIV3sAAAAJ",
    updated: "Dec 2026",
    total: 177,
    hIndex: 6,
    i10: 5,
    perYear: { 2022: 1, 2023: 10, 2024: 45, 2025: 47, 2026: 73 }
};
