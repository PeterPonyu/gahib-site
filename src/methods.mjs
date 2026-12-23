/* The compared methods: what they are and where they were published, as in the references of the article. */
export const PUBLISHED = {
  scVI: ['Deep generative modeling for single-cell transcriptomics', 'Lopez et al., Nature Methods 2018', '10.1038/s41592-018-0229-2'],
  CellBLAST: ['Searching large-scale scRNA-seq databases via unbiased cell embedding with Cell BLAST', 'Cao et al., Nature Communications 2020', '10.1038/s41467-020-17281-7'],
  CLEAR: ['Self-supervised contrastive learning for integrative single cell RNA-seq data analysis', 'Han et al., Briefings in Bioinformatics 2022', '10.1093/bib/bbac377'],
  SCALEX: ['Online single-cell data integration through projecting heterogeneous datasets into a common cell-embedding space', 'Xiong et al., Nature Communications 2022', '10.1038/s41467-022-33758-z'],
  scDeepCluster: ['Clustering single-cell RNA-seq data with a model-based deep learning approach', 'Tian et al., Nature Machine Intelligence 2019', '10.1038/s42256-019-0037-0'],
  scDHMap: ['Complex hierarchical structures in single-cell genomics data unveiled by deep hyperbolic manifold learning', 'Tian et al., Genome Research 2023', '10.1101/gr.277068.122'],
  scGNN: ['scGNN is a novel graph neural network framework for single-cell RNA-Seq analyses', 'Wang et al., Nature Communications 2021', '10.1038/s41467-021-22197-x'],
  scGAC: ['scGAC: a graph attentional architecture for clustering single-cell RNA-seq data', 'Cheng and Ma, Bioinformatics 2022', '10.1093/bioinformatics/btac099'],
  SCEA: ['An optimized graph-based structure for single-cell RNA-seq cell-type classification based on non-linear dimension reduction', 'Akbari Rokn Abadi et al., BMC Genomics 2023', '10.1186/s12864-023-09344-y'],
  scVAG: ['scVAG: unified single-cell clustering via variational-autoencoder integration with graph attention autoencoder', 'Laghaee et al., Heliyon 2024', '10.1016/j.heliyon.2024.e40732'],
  'β-VAE': ['β-VAE: learning basic visual concepts with a constrained variational framework', 'Higgins et al., ICLR 2017'],
  'DIP-VAE': ['Variational inference of disentangled latent concepts from unlabeled observations', 'Kumar et al., ICLR 2018'],
  'TC-VAE': ['Isolating sources of disentanglement in variational autoencoders', 'Chen et al., NeurIPS 2018', '10.48550/arXiv.1802.04942'],
  InfoVAE: ['InfoVAE: balancing learning and inference in variational autoencoders', 'Zhao et al., AAAI 2019', '10.1609/aaai.v33i01.33015885'],
  GAT: ['Graph attention networks', 'Veličković et al., ICLR 2018', '10.48550/arXiv.1710.10903'],
};
export const PLAIN = {
  PCA: 'Principal component analysis, 10 components', ICA: 'Independent component analysis, 10 components', NMF: 'Non-negative matrix factorisation, 10 components', 'Trunc. SVD': 'Truncated singular value decomposition, 10 components', DiffusionMap: 'Nonlinear map built from random walks between cells, 10 components',
  'GM-VAE (Eucl.)': 'VAE with a plain encoder and a Euclidean prior', 'GM-VAE (Poinc.)': 'VAE with a plain encoder and a Poincaré prior', 'GM-VAE (PGM)': 'VAE with a plain encoder and the PGM prior', 'GM-VAE (L-PGM)': 'VAE with a plain encoder and the PGM prior in its learnable form', 'GM-VAE (HW)': 'VAE with a plain encoder and the hyperbolic–Wasserstein prior',
  'Base VAE': 'Plain encoder, no bottleneck, no hyperbolic distance', 'VAE + IB': 'Plain encoder with the bottleneck of two numbers', 'VAE + Hyp': 'Plain encoder with the hyperbolic distance', 'VAE + IB + Hyp': 'Plain encoder with bottleneck and hyperbolic distance',
  MLP: 'Reads every cell alone', Transformer: 'Multi-head self-attention, without the graph',
  GCN: 'Graph convolution with fixed weights', GraphSAGE: 'Samples and aggregates neighbours', Cheb: 'Graph convolution with Chebyshev polynomials', TAG: 'Topology-adaptive graph convolution', GraphTransformer: 'Transformer attention along the graph',
};
/* name in the shared index of the neighbouring sites */
export const INDEX = { CellBLAST: 'Cell BLAST', 'β-VAE': 'Beta-VAE', Cheb: 'ChebNet', 'Trunc. SVD': 'Truncated SVD', GraphTransformer: 'Graph transformer', 'GM-VAE (Poinc.)': 'GM-VAE (Poincaré)', 'GM-VAE (L-PGM)': 'GM-VAE (learnable PGM)', 'GM-VAE (HW)': 'GM-VAE (hyperbolic Wasserstein)' };

/* the seven comparisons: which parts of the model are exchanged (on) or missing (off), and where the result stands.
   Parts: g neighbour graph, e encoder, z code, p prior and KL term, b bottleneck with the hyperbolic distance, d decoder. */
export const COMPARISONS = [
  { id: 'deep', at: 'deep', on: 'gezpbd', off: '', short: 'Another deep model', question: 'Does GAHIB do better than other deep models?' },
  { id: 'classical', at: 'classical', on: 'gezpbd', off: '', short: 'A classical method', question: 'Is a deep model needed at all?' },
  { id: 'geometric', at: 'priors', on: 'p', off: 'gb', short: 'A VAE with another prior', question: 'Would another geometry of the prior do the same?' },
  { id: 'disentangling', at: 'disentangling', on: 'p', off: 'gb', short: 'A VAE with another penalty', question: 'Does it help to force the dimensions apart?' },
  { id: 'ablation', at: 'ablation', on: 'gb', off: '', short: 'Parts left out', question: 'What does each part of GAHIB add?' },
  { id: 'encoder', at: 'encoders', on: 'ge', off: '', short: 'Another encoder', question: 'Which encoder suits the loss best?' },
  { id: 'graph', at: 'graph', on: 'g', off: '', short: 'Another graph operator', question: 'How should cells pass information along the graph?' },
];
