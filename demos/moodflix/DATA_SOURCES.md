# Data provenance and permitted use

## GoEmotions (text emotion classification)

Source: [Google Research GoEmotions repository](https://github.com/google-research/google-research/tree/master/goemotions), associated [ACL 2020 research paper](https://aclanthology.org/2020.acl-main.372/). The official files train.tsv, dev.tsv, test.tsv and emotions.txt are retrieved by download_data.py. The official source reports labeling 58,009 English Reddit comments across 27 emotion categories and neutral. Its agreed-label data splits are 43,410 training, 5,426 development, 5,427 test. The source discusses demographic and annotation bias, potentially problematic comments, and limits on interpretation.

The raw text is not distributed in this repository. The trained TF-IDF and logistic regression pipeline and aggregate metrics are derived artifacts for this course project. The pipeline does not save individual training examples. Use the official source for terms and model card.

Mapping to six broad classes (all source labels must map to the same broad class to retain a comment):

| Mood | GoEmotions labels |
|---|---|
| anger | anger, annoyance, disgust |
| fear | fear, nervousness |
| joy | joy, amusement, excitement, gratitude, love, optimism, relief, pride |
| neutral | neutral |
| sadness | sadness, grief, disappointment, remorse |
| surprise | surprise, realization |

Excluded source labels: admiration, approval, caring, confusion, curiosity, desire, disapproval, embarrassment. Multi-label comments spanning more than one group, or containing an unmapped category, are excluded. Exact normalized duplicate text is excluded in split order (train, dev, test). See metrics.json for counts.

Citation: Dorottya Demszky et al. 2020. GoEmotions: A Dataset of Fine-Grained Emotions. Association for Computational Linguistics. DOI: 10.18653/v1/2020.acl-main.372.

## MovieLens ml-latest-small (catalog and community ratings)

Source: [GroupLens MovieLens datasets](https://grouplens.org/datasets/movielens/latest/), September 2018 snapshot. The processed movies.csv contains titles, years, genres, arithmetic mean ratings, rating counts, and Bayesian weighted ratings. No individual-user records are shipped. The original dataset has 9,742 movies, 100,836 ratings from 610 users; the project retains 3,649 films with at least five ratings and known genres.

The MovieLens data and transformed catalog remain under the original terms, reproduced in full in [MOVIELENS-LICENSE.txt](MOVIELENS-LICENSE.txt). The data may be used for research and redistributed under those terms, including attribution and non-commercial use conditions. Do not use for commercial or revenue-bearing purposes without the permission described in the license. No endorsement by the University of Minnesota or GroupLens is claimed.

Citation: F. Maxwell Harper and Joseph A. Konstan. 2015. The MovieLens Datasets: History and Context. ACM Transactions on Interactive Intelligent Systems 5(4), article 19. https://doi.org/10.1145/2827872.

## Snapshot integrity

source-sha256.json records SHA-256 hashes of retrieved official input files. The original raw data folders are intentionally gitignored; regenerate them using the supplied script if desired. The bundled output catalog and fitted model enable a fully offline demo.

The original GoEmotions dataset was released under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/), per https://github.com/google-research/google-research. This demo redistributes only fitted model parameters and vocabulary, as transformed here; no raw comments or user metadata.
