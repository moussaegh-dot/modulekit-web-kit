/**
 * 📁 useCrudController.js
 *
 * 🎯 Compose the complete CRUD ViewModel.
 */

import {
    useCrudEngine,
    useCrudData,
    useCrudActions,
} from ".";

import CrudViewModelBuilder
    from "../builders/CrudViewModelBuilder";


export function useCrudController(page) {

    /*
    |--------------------------------------------------------------------------
    | Engine
    |--------------------------------------------------------------------------
    */

    const engine = useCrudEngine(page);


    /*
    |--------------------------------------------------------------------------
    | Data
    |--------------------------------------------------------------------------
    */

    const {

        data,

        meta,

        loading,

        error,

        refresh,

    } = useCrudData(

        page,

        engine.apiParams,

    );


    /*
    |--------------------------------------------------------------------------
    | Actions
    |--------------------------------------------------------------------------
    */

    const handlers = useCrudActions({

        page,

        refresh,

    });


    /*
    |--------------------------------------------------------------------------
    | ViewModel
    |--------------------------------------------------------------------------
    */
    const viewModel = CrudViewModelBuilder.build({

        page,

        engine,

        data,

        meta,

        handlers,

        loading,

        error,

    });

    // engine et refresh : utilisés par les fonctionnalités (corbeille, export…).
    return { ...viewModel, engine, refresh };

}