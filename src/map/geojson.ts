import { OGG, PIE, PIE_Enum } from 'piemap-napi/src';
import { PIEFeatureSet, PIEGeometry, PIEMultiPoint, PIEMultiPolygon, PIEMultiPolygon3D, PIEPoint, PIEPoint3D, PIEPolygon, PIEPolygon3D, PIEPolyline, PIEPolyline3D } from 'piemap-napi';

const { UnKnown, Boolean, Byte, INT16, INT32, INT64, Float, Double, Date, Binary, Text, LongBinary, Char, Time, StringList, IntegerList, Integer64List, RealList, NText, Geometry } =
  PIE.FieldInfo.Type;

const { GT_Null, GT_Point, GT_Point3D, GT_MultiPoint, GT_MultiPoint3D, GT_Line, GT_Line3D, GT_Region, GT_Region3D, GT_MultiRegion, GT_MultiRegion3D } = PIE_Enum.PIE_GeometryType;

import Vector2d from 'piemap-napi/src/OGGVector2d';
import Vector3d from 'piemap-napi/src/OGGVector3d';

function GetGeometryType(pGeometry: PIEGeometry) {
  let strGeoType = '';
  switch (pGeometry.GetType()) {
    case GT_Point:
    case GT_Point3D:
      strGeoType = 'Point';
      break;
    case GT_MultiPoint:
    case GT_MultiPoint3D:
      strGeoType = 'MultiPoint';
      break;
    case GT_Line:
    case GT_Line3D:
      strGeoType = 'MultiLineString';
      break;
    case GT_Region:
    case GT_Region3D:
      strGeoType = 'Polygon';
      break;
    case GT_MultiRegion:
    case GT_MultiRegion3D:
      strGeoType = 'MultiPolygon';
      // if (pGeometry.GetSubCount() >= 2) {
      //   strGeoType = 'MultiPolygon';
      // } else {
      //   strGeoType = 'Polygon';
      // }
      break;
    default:
      break;
  }
  return strGeoType;
}

function GetGeometryPoints(pGeometry: PIEGeometry) {
  const pointList = [];
  if (!pGeometry) {
    return pointList;
  }
  switch (pGeometry.GetType()) {
    case GT_Point: {
      const pPoint = PIEPoint.StaticCast(pGeometry);
      const point: Vector2d = pPoint.GetPoint();
      pointList.push(point.x);
      pointList.push(point.y);
      break;
    }
    case GT_Point3D: {
      const pPoint = PIEPoint3D.StaticCast(pGeometry);
      const point: Vector3d = pPoint.GetPoint();
      pointList.push(point.x);
      pointList.push(point.y);
      pointList.push(point.z);
      break;
    }
    case GT_MultiPoint: {
      const pMultiPoint = PIEMultiPoint.StaticCast(pGeometry);
      const nPointCount = pMultiPoint.GetSubCount();
      const pointArray = Array.from({ length: nPointCount }, (_, i) => {
        const pPoint: Vector2d = pMultiPoint.GetPoint(i).GetPoint();
        return [pPoint.x, pPoint.y];
      });
      pointList.push(pointArray);
      break;
    }
    // case GT_MultiPoint3D: {
    //   const pMultiPoint = PIEMultiPoint3D.StaticCast(pGeometry);
    //   const nPointCount = pMultiPoint.GetSubCount();
    //   const pointArray = Array.from({ length: nPointCount }, (_, i) => {
    //     const pPoint: Vector3d = pMultiPoint.GetPoint(i).GetPoint();
    //     return [pPoint.x, pPoint.y, pPoint.z];
    //   });
    //   pointList.push(pointArray);
    //   break;
    // }
    case GT_Line: {
      const pLine = PIEPolyline.StaticCast(pGeometry);
      const subCount = pGeometry.GetSubCount();
      for (let i = 0; i < subCount; i++) {
        const points = [];
        pLine.GetPoints(i, points);
        const pointArray = points[0].map((point: Vector2d) => [point.x, point.y]);
        pointList.push(pointArray);
      }
      break;
    }
    case GT_Line3D: {
      const pLine3D = PIEPolyline3D.StaticCast(pGeometry);
      const subCount = pGeometry.GetSubCount();
      for (let i = 0; i < subCount; i++) {
        const points = [];
        pLine3D.GetPoints(i, points);
        const pointArray = points[0].map((point: Vector3d) => [point.x, point.y, point.z]);
        pointList.push(pointArray);
      }
      break;
    }
    case GT_Region: {
      const pPolygon = PIEPolygon.StaticCast(pGeometry);
      const subCount = pPolygon.GetSubCount();
      for (let i = 0; i < subCount; i++) {
        const points = [];
        pPolygon.GetPoints(i, points);
        const pointArray = points[0].map((point: Vector2d) => [point.x, point.y]);
        pointList.push(pointArray);
      }
      break;
    }
    case GT_Region3D: {
      const pPolygon = PIEPolygon3D.StaticCast(pGeometry);
      const subCount = pPolygon.GetSubCount();
      for (let i = 0; i < subCount; i++) {
        const points = [];
        pPolygon.GetPoints(i, points);
        const pointArray = points[0].map((point: Vector3d) => [point.x, point.y, point.z]);
        pointList.push(pointArray);
      }
      break;
    }
    case GT_MultiRegion: {
      const pMultiPolygon = PIEMultiPolygon.StaticCast(pGeometry);
      const nPolygonCount = pMultiPolygon.GetPolygonCount();
      for (let i = 0; i < nPolygonCount; i++) {
        const pPolygon = pMultiPolygon.GetPolygon(i);
        const subCount = pPolygon.GetSubCount();
        const pointArray = [];
        for (let ii = 0; ii < subCount; ii++) {
          const points = [];
          pPolygon.GetPoints(ii, points);
          const pointArray2 = points[0].map((point: Vector2d) => [point.x, point.y]);
          pointArray.push(pointArray2);
        }
        pointList.push(pointArray);
      }
      break;
    }
    case GT_MultiRegion3D: {
      const pMultiPolygon = PIEMultiPolygon3D.StaticCast(pGeometry);
      const nPolygonCount = pMultiPolygon.GetPolygonCount();
      for (let i = 0; i < nPolygonCount; i++) {
        const pPolygon = pMultiPolygon.GetPolygon(i);
        const subCount = pPolygon.GetSubCount();
        const pointArray = [];
        for (let ii = 0; ii < subCount; ii++) {
          const points = [];
          pPolygon.GetPoints(ii, points);
          const pointArray2 = points[0].map((point: Vector3d) => [point.x, point.y, point.z]);
          pointArray.push(pointArray2);
        }
        pointList.push(pointArray);
      }
      break;
    }
    case GT_Null:
    default:
      break;
  }

  return pointList;
}

export function featureSet_to_geojson(pFeatureSet: PIEFeatureSet, maxFeatures?: number) {
  const pFeatureDataset = pFeatureSet.GetDataset();
  const _maxFeatures = maxFeatures || pFeatureSet.GetFeatureCount();
  const layer_name = pFeatureDataset.GetName();
  // const str_wkt = pFeatureDataset.GetSpatialReference().ToWKT();
  const epsg_code = pFeatureDataset.GetSpatialReference().GetEPSG() || 4326;
  const epsgstr = `EPSG:${epsg_code}`;

  if (undefined === pFeatureDataset) {
    return undefined;
  }

  type GeoJSON_Feature_Geometry = {
    type: 'Unknown' | 'Point' | 'MultiPoint' | 'LineString' | 'MultiLineString' | 'Polygon' | 'MutiPolygon' | string;
    coordinates: [][];
  };
  type GeoJSON_Feature = {
    type: 'Feature';
    properties: { [_: string]: string | number | [] };
    geometry: GeoJSON_Feature_Geometry;
  };
  type GeoJSON_CRS = { type: 'name'; properties: { name: string | 'urn:ogc:def:crs:OGC:1.3:CRS84' } };
  type GeoJSON = {
    type: 'FeatureCollection';
    name: string;
    crs: GeoJSON_CRS | string;
    features: GeoJSON_Feature[];
  };

  // 初始化 GeoJSON 对象
  const geojson: GeoJSON = {
    type: 'FeatureCollection',
    name: layer_name,
    crs: {
      type: 'name',
      properties: {
        name: epsgstr,
        // name: 'EPSG:4326',
      },
    },
    // crs: epsgstr,
    features: [],
  };

  pFeatureSet.MoveFirst();

  let cnt = 0;
  while (cnt < _maxFeatures && pFeatureSet.IsEOF() === false) {
    cnt++;
    const featureObject: GeoJSON_Feature = {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'Unknown',
        coordinates: [],
      },
    };

    // 获取属性
    const field_cnt = pFeatureDataset.GetFieldCount();
    // console.log('field count:', field_cnt);
    const fields = Array.from({ length: field_cnt }, (_, i) => pFeatureDataset.GetFieldInfoAt(i));
    // console.log('fields', fields);

    fields.forEach((field) => {
      const { strFieldName, nFieldType } = field;
      let fieldValue;

      if (nFieldType === Text || nFieldType === Char || nFieldType === NText) {
        fieldValue = pFeatureSet.GetFieldValueString(strFieldName);
      } else if (nFieldType === Double) {
        fieldValue = pFeatureSet.GetFieldValueDouble(strFieldName);
      } else if (nFieldType === Float) {
        fieldValue = pFeatureSet.GetFieldValueFloat(strFieldName);
      } else if (nFieldType === INT16) {
        fieldValue = pFeatureSet.GetFieldValueInt16(strFieldName);
      } else if (nFieldType === INT32) {
        fieldValue = pFeatureSet.GetFieldValueInt32(strFieldName);
      } else if (nFieldType === INT64) {
        fieldValue = pFeatureSet.GetFieldValueInt64(strFieldName);
      } else if (nFieldType === StringList) {
        const tlist = [];
        pFeatureSet.GetFieldValueList(strFieldName, tlist);
        fieldValue = tlist;
      } else if (nFieldType === IntegerList) {
        const tlist = [];
        pFeatureSet.GetFieldValueList(strFieldName, tlist);
        fieldValue = tlist;
      }

      featureObject.properties[strFieldName] = fieldValue;
      // console.log(strFieldName, fieldValue);
    });

    // 获取几何信息
    const pGeometry = pFeatureSet.GetGeometry();
    if (pGeometry) {
      const geometryType = GetGeometryType(pGeometry);
      const pointsList = GetGeometryPoints(pGeometry);

      const geometryObject: GeoJSON_Feature_Geometry = {
        type: geometryType,
        coordinates: [],
      };
      geometryObject.coordinates = pointsList;

      // if (geometryType === "Point" && pointsList.length === 1) {
      //     geometryObject.coordinates = pointsList;
      // } else if (geometryType === "MultiPolygon" || geometryType === "Polygon") {
      //     geometryObject.coordinates = pointsList.map(pointArray => {
      //         return pointArray.map(point => [point.x, point.y]);
      //     });
      // } else if (geometryType === "MultiPoint") {
      //     geometryObject.coordinates = pointsList.map(point => [point.x, point.y]);
      // }

      featureObject.geometry = geometryObject;
    }

    geojson.features.push(featureObject);
    pFeatureSet.MoveNext();
  }

  return geojson;
}

// console.log(p_result_featureset.GetFeatureCount())

// fs.writeFileSync('z.geojson', JSON.stringify(geojson, null, 1));
